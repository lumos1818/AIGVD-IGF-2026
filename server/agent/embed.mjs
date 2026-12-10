// 向量化：multilingual-e5-small（384 维，本地 ONNX，无需外网 API）。
// 查询与文档使用不同的前缀，跨语言（英文提问 / 中文展签）靠的就是这个模型。
import { pipeline } from '@huggingface/transformers';

const MODEL = process.env.EMBEDDING_MODEL || 'Xenova/multilingual-e5-small';

let extractorPromise = null;

function getExtractor() {
  if (!extractorPromise) {
    extractorPromise = pipeline('feature-extraction', MODEL, { dtype: 'q8' });
  }
  return extractorPromise;
}

export function embeddingModel() {
  return MODEL;
}

export async function embedBatch(texts, kind = 'passage') {
  if (!Array.isArray(texts) || !texts.length) throw new Error('embedBatch 需要非空文本数组');
  const extractor = await getExtractor();
  const output = await extractor(
    texts.map((t) => `${kind}: ${t}`),
    { pooling: 'mean', normalize: true }
  );
  return output.tolist();
}
