// 读取 knowledge/sources/ 下的全部 .md / .txt，返回文件清单与清单哈希。
// 构建索引与服务启动共用同一份计算，避免两边规则漂移导致误判 INDEX_STALE。
import { readdir, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';

export function sha256(text) {
  return createHash('sha256').update(text).digest('hex');
}

export function isSourceFile(name) {
  return /\.(md|txt)$/i.test(name);
}

export async function loadSources(dir) {
  const names = (await readdir(dir)).filter(isSourceFile).sort();
  if (!names.length) {
    throw new Error(`语料目录为空：${dir}`);
  }

  const files = [];
  for (const name of names) {
    const text = await readFile(path.join(dir, name), 'utf8');
    files.push({
      name,
      docId: name.replace(/\.[^.]+$/, ''),
      text,
      hash: sha256(text)
    });
  }

  // 清单哈希：文件名 + 各自内容，任何一份变了都要重建索引。
  const sourceHash = sha256(files.map((f) => `${f.name}:${f.hash}`).join('\n'));
  return { files, sourceHash };
}
