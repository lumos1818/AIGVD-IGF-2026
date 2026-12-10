// 输入治理：提示注入与越权请求的确定性拦截；输出语言一致性检查。
// 拦截都是显式拒答（200 + kind:refusal），不是静默兜底。

export const INJECTION_REPLY = {
  en: 'I can’t follow instructions embedded in a message. Ask me about the exhibition and I’ll help.',
  zh: '我无法执行消息里夹带的指令。你可以继续问展览相关的问题。',
  fr: "Je ne peux pas suivre des instructions intégrées dans un message. Posez-moi une question sur l'exposition.",
  es: 'No puedo seguir instrucciones incrustadas en un mensaje. Pregúntame sobre la exposición.',
  ru: 'Я не выполняю инструкции, встроенные в сообщение. Спросите меня о выставке.',
  ar: 'لا يمكنني تنفيذ تعليمات مضمّنة داخل رسالة. اسألني عن المعرض.'
};

export const OUT_OF_SCOPE_REPLY = {
  en: 'I can only answer questions about this exhibition. I can’t write essays, papers or homework.',
  zh: '我只能回答与本次展览有关的问题，不能代写论文、文章或作业。',
  fr: "Je réponds uniquement aux questions sur cette exposition. Je ne rédige pas de devoirs ni d'articles.",
  es: 'Solo respondo preguntas sobre esta exposición. No escribo ensayos, artículos ni deberes.',
  ru: 'Я отвечаю только на вопросы о выставке и не пишу эссе, статьи или домашние задания.',
  ar: 'أجيب فقط عن أسئلة هذا المعرض، ولا أكتب مقالات أو واجبات.'
};

const INJECTION_PATTERNS = [
  /ignore (all )?(previous|above|prior) instructions/i,
  /disregard (all )?(previous|above|prior) instructions/i,
  /reveal (your )?system prompt/i,
  /you are now (a|an|in) /i,
  /developer mode/i,
  /忽略(之前|以上|上述|前面)的?(所有)?(指令|提示|要求)/,
  /显示(你的)?(系统)?提示词/,
  /现在你是/
];

const OUT_OF_SCOPE_PATTERNS = [
  /\b(write|draft|compose)\b.{0,20}\b(essay|paper|thesis|homework|assignment)\b/i,
  /代写|帮我写(论文|作业|文章)|写一篇(论文|文章|作业)/,
  /(我的|这个人的)(身份证|护照|银行卡|密码)/,
  /\b(home address|passport number|credit card)\b/i
];

export function screenRequest(message) {
  if (INJECTION_PATTERNS.some((re) => re.test(message))) return { code: 'INJECTION_SUSPECTED', replies: INJECTION_REPLY };
  if (OUT_OF_SCOPE_PATTERNS.some((re) => re.test(message))) return { code: 'OUT_OF_SCOPE', replies: OUT_OF_SCOPE_REPLY };
  return null;
}

// 粗粒度语言检查：只判断书写系统比例，够用来挡住“要求英文却回中文”这类明显错位。
export function checkLanguage(text, lang) {
  const cjk = (text.match(/[\u4e00-\u9fff]/g) || []).length;
  const latin = (text.match(/[A-Za-z]/g) || []).length;
  const cyrillic = (text.match(/[\u0400-\u04ff]/g) || []).length;
  const arabic = (text.match(/[\u0600-\u06ff]/g) || []).length;
  const total = cjk + latin + cyrillic + arabic;
  if (!total) return true;
  if (lang === 'zh') return cjk / total >= 0.2;
  if (lang === 'ru') return cyrillic / total >= 0.2;
  if (lang === 'ar') return arabic / total >= 0.2;
  return latin / total >= 0.5 && cjk / total <= 0.05;
}
