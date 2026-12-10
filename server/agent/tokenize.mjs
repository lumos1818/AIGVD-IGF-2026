// 中英混排分词：拉丁词按词切，中文按二元组切，避免引入分词依赖。
// 停用词必须索引期与查询期一致，否则“怎么/什么/哪里”这类虚词会把无关问题拉到阈值以上。
const STOPWORDS = new Set([
  // 英文
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'to', 'of', 'in', 'on', 'at', 'for', 'and', 'or',
  'what', 'which', 'who', 'how', 'why', 'where', 'when', 'do', 'does', 'did', 'can', 'could', 'should',
  'i', 'you', 'we', 'they', 'it', 'me', 'my', 'your', 'our', 'this', 'that', 'these', 'those', 'about',
  'tell', 'show', 'please', 'there', 'here', 'from', 'with', 'as', 'by', 'not', 'no',
  // 中文单字
  '的', '了', '吗', '呢', '吧', '是', '在', '有', '和', '与', '或', '及', '我', '你', '他', '她', '它',
  '这', '那', '哪', '个', '些', '就', '也', '都', '很', '会', '要', '能', '对', '把', '被', '从', '到',
  '去', '来', '上', '下', '里', '中', '之', '其', '而', '但', '如', '果', '所', '以', '为', '地', '得',
  // 中文双字（含常见问句骨架）
  '什么', '是什', '怎么', '怎样', '如何', '为什', '么样', '可以', '是否', '哪些', '哪个', '哪里', '请问',
  '我们', '你们', '他们', '这个', '那个', '这些', '那些', '就是', '不是', '以及', '因为', '所以', '但是',
  '如果', '一个', '有什', '介绍', '告诉', '想知', '知道', '一下', '关于', '能否', '需要', '在哪', '哪儿', '么走'
]);

export function tokenize(text) {
  const tokens = [];
  const source = String(text || '').toLowerCase();
  const re = /[a-z0-9][a-z0-9._-]*|[\u4e00-\u9fff]+/g;
  let m;
  while ((m = re.exec(source)) !== null) {
    const piece = m[0];
    if (/^[a-z0-9]/.test(piece)) {
      if (piece.length >= 2 && !STOPWORDS.has(piece)) tokens.push(piece);
      continue;
    }
    const chars = Array.from(piece);
    if (chars.length === 1) {
      if (!STOPWORDS.has(chars[0])) tokens.push(chars[0]);
      continue;
    }
    for (let i = 0; i < chars.length - 1; i += 1) {
      const pair = chars[i] + chars[i + 1];
      if (!STOPWORDS.has(pair)) tokens.push(pair);
    }
  }
  return tokens;
}

export function termCounts(tokens) {
  const counts = new Map();
  for (const t of tokens) counts.set(t, (counts.get(t) || 0) + 1);
  return counts;
}

// 标题权重：标题里的词重复计数，避免“OpenValue”这种专名被正文里顺带提一句的短块抢走排名。
export const TITLE_WEIGHT = 3;

export function weightedTokens(title, text) {
  const tokens = [];
  const titleTokens = tokenize(title);
  for (let i = 0; i < TITLE_WEIGHT; i += 1) tokens.push(...titleTokens);
  tokens.push(...tokenize(text));
  return tokens;
}
