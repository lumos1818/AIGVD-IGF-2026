// 索引构建：knowledge/sources/*.{md,txt} → knowledge/index.json
// 规则：
//   1. 支持任意多个源文件，每个文件一个 docId（文件名去扩展名）。
//   2. 有 ## / ### 标题的按标题切；没有标题的按段落窗口切（800 字，重叠 120 字）。
//   3. dest 优先取标题里反引号包裹的展厅 id；其次取文件名（若与展厅 id 同名）。
// 幂等：源文件不变则索引不变；任一文件变化，sourceHash 变化，服务会拒绝旧索引（INDEX_STALE）。
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DESTINATIONS } from '../agent/contracts.mjs';
import { termCounts, weightedTokens } from '../agent/tokenize.mjs';
import { embedBatch, embeddingModel } from '../agent/embed.mjs';
import { loadSources } from '../agent/sources.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SOURCES_DIR = path.join(ROOT, 'knowledge', 'sources');
const OUTPUT = path.join(ROOT, 'knowledge', 'index.json');

const K1 = 1.2;
const B = 0.75;
const MIN_CHARS = 40;
const WINDOW_CHARS = 800;
const WINDOW_OVERLAP = 120;

const { files, sourceHash } = await loadSources(SOURCES_DIR);

const chunks = [];
for (const file of files) {
  for (const piece of splitFile(file)) {
    if (piece.text.length < MIN_CHARS) continue;
    chunks.push({
      id: 'k-' + String(chunks.length + 1).padStart(2, '0'),
      docId: file.docId,
      title: piece.title,
      level: piece.level,
      dest: piece.dest,
      text: piece.text
    });
  }
}

function splitFile(file) {
  const lines = file.text.split('\n');
  const hasHeadings = lines.some((line) => /^#{2,3}\s+/.test(line));
  return hasHeadings ? splitByHeading(file, lines) : splitByWindow(file);
}

function splitByHeading(file, lines) {
  const out = [];
  let sectionDest = '';
  let current = null;

  const flush = () => {
    if (!current) return;
    const { lines: body, skip, title, level, dest } = current;
    current = null;
    if (skip) return;
    const text = body.join('\n').replace(/\n{3,}/g, '\n\n').trim();
    if (text.length < MIN_CHARS) return;
    out.push({ title, level, dest, text });
  };

  for (const line of lines) {
    const h2 = /^##\s+(.+)$/.exec(line);
    const h3 = /^###\s+(.+)$/.exec(line);
    if (h2 || h3) {
      flush();
      const heading = (h2 || h3)[1].trim();
      const level = h2 ? 2 : 3;
      const dest = destOf(heading);
      if (level === 2) sectionDest = dest;
      current = {
        title: cleanTitle(heading),
        level,
        dest: dest || (level === 3 ? sectionDest : defaultDest(file)),
        lines: [],
        skip: /^0\./.test(heading) // 第 0 节是写作纪律，不是展陈知识
      };
      continue;
    }
    if (!current) continue; // 首个 # 标题与空行
    if (!current.skip) current.lines.push(line);
  }
  flush();
  return out;
}

function splitByWindow(file) {
  const paragraphs = file.text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const out = [];
  let buf = '';
  for (const paragraph of paragraphs) {
    if (buf && buf.length + paragraph.length + 2 > WINDOW_CHARS) {
      out.push(buf);
      buf = buf.slice(-WINDOW_OVERLAP) + '\n\n' + paragraph;
    } else {
      buf = buf ? buf + '\n\n' + paragraph : paragraph;
    }
  }
  if (buf.trim()) out.push(buf);

  return out.map((text, index) => ({
    title: paragraphs.length > 1 ? `${file.docId} · ${index + 1}` : file.docId,
    level: 2,
    dest: defaultDest(file),
    text
  }));
}

function destOf(heading) {
  const ids = [...heading.matchAll(/`([a-z][a-z0-9-]*)`/g)].map((m) => m[1]);
  return ids.find((id) => DESTINATIONS.includes(id)) || '';
}

function defaultDest(file) {
  return DESTINATIONS.includes(file.docId) ? file.docId : '';
}

function cleanTitle(heading) {
  return heading.replace(/`/g, '').replace(/^\d+(\.\d+)*\.?\s*/, '').trim();
}

const prepared = chunks.map((c) => {
  const tokens = weightedTokens(c.title, c.text);
  return { ...c, dl: tokens.length, tf: termCounts(tokens) };
});

const df = {};
for (const c of prepared) {
  for (const term of c.tf.keys()) df[term] = (df[term] || 0) + 1;
}

const totalLen = prepared.reduce((sum, c) => sum + c.dl, 0);

// 向量化必须在构建期完成并落盘；模型不可用就让构建失败，不产出“只有词法”的索引。
const vectors = (await embedBatch(prepared.map((c) => `${c.title}\n${c.text}`), 'passage'))
  .map((v) => v.map((n) => Number(n.toFixed(6))));
if (vectors.length !== prepared.length) {
  throw new Error(`向量数量 ${vectors.length} 与切片数量 ${prepared.length} 不一致`);
}
const dim = vectors[0].length;

const index = {
  version: 2,
  mode: 'hybrid',
  embedding: { model: embeddingModel(), dim },
  source: 'sources/',
  sourceHash,
  manifest: files.map((f) => ({ name: f.name, docId: f.docId, hash: f.hash })),
  builtAt: new Date().toISOString(),
  k1: K1,
  b: B,
  N: prepared.length,
  avgdl: Number((totalLen / Math.max(1, prepared.length)).toFixed(3)),
  df,
  vectors,
  chunks: prepared.map((c) => ({
    id: c.id,
    docId: c.docId,
    title: c.title,
    dest: c.dest,
    level: c.level,
    text: c.text,
    dl: c.dl
  }))
};

await writeFile(OUTPUT, JSON.stringify(index) + '\n', 'utf8');
console.log(`[index] ${files.length} sources, ${index.chunks.length} chunks, ${Object.keys(df).length} terms, ${dim}-dim vectors`);
for (const f of files) console.log(`[index]   ${f.name} -> ${f.docId}`);
console.log(`[index] embedding ${index.embedding.model}`);
console.log(`[index] sourceHash ${sourceHash.slice(0, 12)}…`);
