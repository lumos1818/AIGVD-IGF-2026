// 契约层：导航目的地、引用来源、语言名、错误类型、模型输出校验
// 所有“模型说了什么算数”的判断都集中在这里，server.mjs 不再自己解析。

export const DESTINATIONS = [
  'intro',
  'jiang', 'evidence', 'archive',
  'ov',
  'data',
  'governance',
  'institute', 'team', 'collaboration',
  'other-teams'
];

export const SOURCE_REFS = [
  'preprint-fig-5a',
  'preprint-fig-5b',
  'preprint-fig-5c',
  'preprint-ssrn-7711938',
  'preprint-rs-11904863',
  'exhibit-jiang',
  'exhibit-ov',
  'exhibit-vfmap',
  'exhibit-ivd',
  'exhibit-institute',
  'exhibit-teams',
  'preprint-ssrn-6449738',
  'preprint-ssrn-6472178',
  'exhibit-prologue',
  'exhibit-archive',
  'exhibit-team',
  'exhibit-collaboration'
];

export const LANG_NAMES = {
  en: 'English',
  zh: 'Simplified Chinese (简体中文)',
  fr: 'French (Français)',
  es: 'Spanish (Español)',
  ru: 'Russian (Русский)',
  ar: 'Arabic (العربية)'
};

// 检索空时的明确结论。它是业务结果，不是兜底：不调用模型，不编内容。
export const REFUSALS = {
  en: 'Sorry — I can’t answer that from the exhibition material. Try asking in a different way, or ask me which hall to visit.',
  zh: '抱歉，这个问题我回答不了。你可以换个问法，或者问我去哪个展厅看看。',
  fr: "Désolé, je ne peux pas répondre à cette question à partir du contenu de l'exposition. Reformulez-la, ou demandez-moi quelle salle visiter.",
  es: 'Lo siento, no puedo responder a esa pregunta con el contenido de la exposición. Prueba a formularla de otra manera o pregúntame qué sala visitar.',
  ru: 'Извините, я не могу ответить на этот вопрос по материалам выставки. Попробуйте переформулировать или спросите, какой зал посетить.',
  ar: 'عذرًا، لا يمكنني الإجابة عن هذا السؤال من مواد المعرض. جرّب صياغته بشكل آخر أو اسألني أي قاعة تزور.'
};

export class AgentError extends Error {
  constructor(code, message, status = 502) {
    super(message);
    this.name = 'AgentError';
    this.code = code;
    this.status = status;
  }
}

const MAX_REPLY_CHARS = 1200;

export function parseStructured(text, { evidenceIds = [] } = {}) {
  const raw = String(text || '').trim();
  // 只接受“整段就是一个 JSON”，模型夹带解释文字一律视为不合格（不猜测、不截取）。
  const cleaned = raw.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
  let obj;
  try {
    obj = JSON.parse(cleaned);
  } catch {
    throw new AgentError('MODEL_INVALID_JSON', 'model output is not a single JSON object');
  }
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    throw new AgentError('MODEL_INVALID_SHAPE', 'model output is not a JSON object');
  }
  if (typeof obj.reply !== 'string' || !obj.reply.trim()) {
    throw new AgentError('MODEL_INVALID_SHAPE', 'reply is missing or empty');
  }
  const reply = obj.reply.trim();
  if (reply.length > MAX_REPLY_CHARS) {
    throw new AgentError('MODEL_REPLY_TOO_LONG', `reply exceeds ${MAX_REPLY_CHARS} chars`);
  }

  const destination = obj.destination === undefined || obj.destination === null ? '' : obj.destination;
  if (typeof destination !== 'string' || (destination && !DESTINATIONS.includes(destination))) {
    throw new AgentError('MODEL_INVALID_DESTINATION', `unknown destination: ${String(destination).slice(0, 40)}`);
  }

  const suggestions = stringList(obj.suggestions, 'suggestions', 3);
  if (!suggestions.length) {
    throw new AgentError('MODEL_INVALID_SHAPE', 'suggestions must contain 1-3 follow-up questions');
  }

  const sources = stringList(obj.sources, 'sources', 6, true).filter((s) => SOURCE_REFS.includes(s));

  const citations = stringList(obj.citations, 'citations', 8, true);
  const unknown = citations.filter((id) => !evidenceIds.includes(id));
  if (unknown.length) {
    // 引用了不存在的证据等于伪造出处，直接判失败。
    throw new AgentError('CITATION_NOT_FOUND', `unknown citation ids: ${unknown.join(',')}`);
  }

  return { reply, destination, suggestions, sources, citations };
}

function stringList(value, field, max, optional = false) {
  if (value === undefined || value === null) {
    if (optional) return [];
    throw new AgentError('MODEL_INVALID_SHAPE', `${field} is missing`);
  }
  if (!Array.isArray(value)) {
    throw new AgentError('MODEL_INVALID_SHAPE', `${field} is not an array`);
  }
  const out = value
    .filter((v) => typeof v === 'string' && v.trim())
    .map((v) => v.trim());
  if (out.length > max) {
    throw new AgentError('MODEL_INVALID_SHAPE', `${field} exceeds ${max} items`);
  }
  return out;
}
