// 检索：向量相似度为主，BM25 只用来给专名/编号补一次排序，两路用 RRF 融合。
// 索引在构建期已算好向量，运行期只算一次查询向量（本地 ONNX，几十毫秒）。
import { readFile } from 'node:fs/promises';
import { termCounts, tokenize, weightedTokens } from './tokenize.mjs';
import { embedBatch } from './embed.mjs';

const RRF_K = 60;

export async function loadIndex(file) {
  let parsed;
  try {
    parsed = JSON.parse(await readFile(file, 'utf8'));
  } catch (err) {
    throw new Error(`index.json 不可读或不是合法 JSON：${err.message}`);
  }
  if (!parsed || parsed.version !== 2) {
    throw new Error('index.json 版本不匹配：需要 version=2（含向量），请运行 node server/scripts/build-index.mjs');
  }
  if (!Array.isArray(parsed.chunks) || !parsed.chunks.length) {
    throw new Error('index.json 结构不合法：缺少 chunks');
  }
  if (!Array.isArray(parsed.vectors) || parsed.vectors.length !== parsed.chunks.length) {
    throw new Error('index.json 结构不合法：vectors 与 chunks 数量不一致');
  }
  if (!parsed.embedding || !parsed.embedding.dim) {
    throw new Error('index.json 结构不合法：缺少 embedding.dim');
  }
  for (const vector of parsed.vectors) {
    if (!Array.isArray(vector) || vector.length !== parsed.embedding.dim) {
      throw new Error(`向量维度与 embedding.dim=${parsed.embedding.dim} 不一致`);
    }
  }
  for (const chunk of parsed.chunks) {
    if (typeof chunk.id !== 'string' || typeof chunk.text !== 'string') {
      throw new Error(`chunk 结构不合法：${chunk && chunk.id}`);
    }
    chunk.tf = termCounts(weightedTokens(chunk.title, chunk.text));
    chunk.dl = [...chunk.tf.values()].reduce((sum, n) => sum + n, 0);
  }
  parsed.byId = new Map(parsed.chunks.map((c) => [c.id, c]));
  return parsed;
}

export async function search(index, query, { topK = 4, minSimilarity = 0.8 } = {}) {
  const [queryVector] = await embedBatch([query], 'query');
  const similarities = index.chunks.map((chunk, i) => dot(queryVector, index.vectors[i]));
  const bestSim = Math.max(...similarities, 0);

  const denseRank = rankMap(similarities.map((sim, i) => [index.chunks[i].id, sim]));
  const lexicalRank = bm25Rank(index, query);

  const hits = index.chunks
    .map((chunk, i) => ({
      ...chunk,
      sim: similarities[i],
      score: 1 / (RRF_K + denseRank.get(chunk.id)) + 1 / (RRF_K + lexicalRank.get(chunk.id))
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);

  // 阈值只看向量相似度：RRF 分数没有绝对含义，不能拿来判断“有没有”。
  if (bestSim < minSimilarity) return { hits: [], bestSim, terms: tokenize(query) };
  return { hits, bestSim, terms: tokenize(query) };
}

function dot(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i += 1) sum += a[i] * b[i];
  return sum;
}

// 分数降序 → 名次 Map；未命中排在所有命中之后
function rankMap(pairs) {
  return new Map(
    [...pairs].sort((a, b) => b[1] - a[1]).map(([id], i) => [id, i + 1])
  );
}

function bm25Rank(index, query) {
  const terms = [...new Set(tokenize(query))];
  const scores = new Map();
  for (const term of terms) {
    const df = index.df[term] || 0;
    if (!df) continue;
    const idf = Math.log(1 + (index.N - df + 0.5) / (df + 0.5));
    for (const chunk of index.chunks) {
      const tf = chunk.tf.get(term) || 0;
      if (!tf) continue;
      const norm = 1 - index.b + index.b * (chunk.dl / index.avgdl);
      scores.set(chunk.id, (scores.get(chunk.id) || 0) + (idf * (tf * (index.k1 + 1))) / (tf + index.k1 * norm));
    }
  }
  // 没被词法命中的块给一个很大的名次，融合时几乎不贡献分数
  return new Map(index.chunks.map((c) => [c.id, scores.has(c.id) ? rankOf(scores, c.id) : 1e6]));
}

function rankOf(scores, id) {
  const target = scores.get(id);
  let rank = 1;
  for (const value of scores.values()) if (value > target) rank += 1;
  return rank;
}
