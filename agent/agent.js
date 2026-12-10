/* AIGVD exhibition guide: six-language launcher below the destination list. */
(() => {
  'use strict';

  const mount = document.getElementById('agentMount');
  if (!mount) return;

  const API = (mount.dataset.api || '/api').replace(/\/+$/, '');
  // 跟随页面语言：zh.html 用中文界面，其余用英文。
  const requestedLang = new URLSearchParams(location.search).get('lang') || document.documentElement.lang.split('-')[0];
  const LANG = ['zh','en','fr','es','ru','ar'].includes(requestedLang) ? requestedLang : 'en';
  const MAX_LEN = 500;
  const CHAT_TIMEOUT_MS = 45000;
  const ASR_TIMEOUT_MS = 30000;
  const TTS_TIMEOUT_MS = 30000;
  const HEALTH_TIMEOUT_MS = 4000;
  const REC_MAX_MS = 20000;
  const SESSION_KEY = 'aigvd-agent-session';

  const STRINGS = {
    en: {
      eyebrow: 'EXHIBITION AGENT',
      title: 'Ask the guide',
      subtitle: 'Exhibition agent',
      online: 'Guide online',
      offline: 'Offline',
      you: 'YOU',
      guide: 'GUIDE',
      greeting:
        'I am the guide to this whole exhibition, not just one hall. Ask about the Edge of Tomorrow prologue, Jiang World, OpenValue, VF-Map, value governance, the institute or the research teams — I will explain it and take you to the hall that answers it.',
      suggestions: [
        'Where should I start?',
        'What did the Jiang World experiment find?',
        'What is OpenValue (OV)?'
      ],
      placeholder: 'Ask about any hall…',
      inputLabel: 'Ask the exhibition guide',
      send: 'Send message',
      micStart: 'Start voice input',
      micStop: 'Stop voice input',
      thinking: 'Looking through the exhibition material…',
      listening: 'Listening… click the microphone again to stop.',
      transcribing: 'Transcribing…',
      speaking: 'Reading the reply aloud…',
      goto: 'Open: {name}',
      sources: 'Sources',
      readAloud: 'Read replies aloud',
      readAloudOn: 'Stop reading aloud',
      note: 'Replies are cached in server memory only — no conversation logs are kept.',
      voiceNote: 'Audio is sent to the server for recognition only; recordings are not stored.',
      offlineTitle: 'The guide is not connected',
      offlineBody: 'The agent service is not reachable right now, so you can open any hall directly:',
      errNetwork: 'Cannot reach the guide service. Please try again.',
      errTimeout: 'The guide took too long to answer. Please try again.',
      errGeneric: 'Something went wrong. Please try again.',
      errAsrUnavailable: 'Voice input is not available right now. Please type instead.',
      errMicDenied: 'Microphone permission was denied.',
      errVoiceUnsupported: 'This browser does not support voice input.',
      errAsr: 'Voice recognition failed. Please type instead.',
      errTts: 'Voice playback failed.',
      errTooLong: 'Please keep your question under 500 characters.',
      destinations: {
        intro: 'Edge of Tomorrow · Prologue',
        jiang: 'Jiang World · Dynamic evaluation',
        evidence: 'Jiang World · Four findings',
        archive: 'Scenario archive',
        ov: 'OpenValue / OV',
        data: 'VF-Map',
        governance: 'Value governance',
        institute: 'AIGVD Institute',
        team: 'Research group and project members',
        collaboration: 'Collaboration network',
        'other-teams': 'Our teams'
      }
    },
    zh: {
      eyebrow: '展陈智能助理',
      title: '询问导览',
      subtitle: '展览导览助理',
      online: '导览在线',
      offline: '离线',
      you: '你',
      guide: '导览',
      greeting:
        '我是整个展览的导览助理，不只负责某一个展厅。你可以问序章、蒋女士的多重宇宙、OpenValue、VF-Map、价值治理、研究院或研究团队——我会解释，并带你去对应的展厅。',
      suggestions: [
        '我应该从哪里开始？',
        '蒋女士的实验发现了什么？',
        'OpenValue 是什么？'
      ],
      placeholder: '问问任意展厅…',
      inputLabel: '向展览导览提问',
      send: '发送消息',
      micStart: '开始语音输入',
      micStop: '停止语音输入',
      thinking: '正在翻阅展陈资料…',
      listening: '正在聆听…再次点击麦克风结束。',
      transcribing: '正在识别…',
      speaking: '正在朗读回答…',
      goto: '前往：{name}',
      sources: '来源',
      readAloud: '朗读回答',
      readAloudOn: '停止朗读',
      note: '回答仅缓存在服务端内存，不保存对话记录。',
      voiceNote: '音频仅用于识别，不会存储录音。',
      offlineTitle: '导览暂未连接',
      offlineBody: '助理服务暂时不可用，你可以直接进入任意展厅：',
      errNetwork: '无法连接导览服务，请重试。',
      errTimeout: '导览响应超时，请重试。',
      errGeneric: '出了点问题，请重试。',
      errAsrUnavailable: '语音输入暂不可用，请改用文字。',
      errMicDenied: '麦克风权限被拒绝。',
      errVoiceUnsupported: '当前浏览器不支持语音输入。',
      errAsr: '语音识别失败，请改用文字。',
      errTts: '语音播放失败。',
      errTooLong: '问题请控制在 500 字以内。',
      destinations: {
        intro: '明日边缘 · 序章',
        jiang: '蒋女士的多重宇宙 · 动态评估',
        evidence: '蒋女士 · 四类发现',
        archive: '情境档案',
        ov: 'OpenValue / OV',
        data: 'VF-Map',
        governance: '价值治理',
        institute: 'AIGVD 研究院',
        team: '研究团队与项目成员',
        collaboration: '合作网络',
        'other-teams': '我们的团队'
      }
    }
  };

  const SOURCE_LABELS = {
    'preprint-fig-5a': 'Preprint · Fig. 5A',
    'preprint-fig-5b': 'Preprint · Fig. 5B',
    'preprint-fig-5c': 'Preprint · Fig. 5C',
    'preprint-ssrn-7711938': 'SSRN 7711938',
    'preprint-rs-11904863': 'Research Square rs-11904863',
    'exhibit-jiang': 'Hall 01 · Jiang World',
    'exhibit-ov': 'Hall 02 · OpenValue',
    'exhibit-vfmap': 'Hall 03 · VF-Map',
    'exhibit-ivd': 'Hall 04 · Internal value development',
    'exhibit-institute': 'Hall 05 · Institute',
    'exhibit-teams': 'Teams',
    'preprint-ssrn-6449738': 'SSRN 6449738',
    'preprint-ssrn-6472178': 'SSRN 6472178',
    'exhibit-prologue': 'Edge of Tomorrow',
    'exhibit-archive': 'Scenario archive',
    'exhibit-team': 'Research group',
    'exhibit-collaboration': 'Collaboration network'
  };

  Object.assign(STRINGS, {"fr": {"eyebrow": "GUIDE DE L’EXPOSITION", "title": "Interroger le guide", "subtitle": "Guide de l’exposition", "online": "Guide connecté", "offline": "Hors ligne", "you": "VOUS", "guide": "GUIDE", "greeting": "Je vous accompagne dans toute l’exposition. Posez vos questions sur le prologue, Jiang World, OpenValue, VF-Map, la gouvernance des valeurs, AIGVD ou les équipes de recherche.", "placeholder": "Une question sur l’exposition…", "inputLabel": "Poser une question au guide", "send": "Envoyer le message", "micStart": "Démarrer la saisie vocale", "micStop": "Arrêter la saisie vocale", "thinking": "Consultation des documents de l’exposition…", "listening": "Écoute en cours… Cliquez à nouveau sur le microphone pour arrêter.", "transcribing": "Transcription en cours…", "speaking": "Lecture de la réponse…", "goto": "Ouvrir : {name}", "sources": "Sources", "readAloud": "Lire les réponses à voix haute", "readAloudOn": "Arrêter la lecture", "note": "Les échanges sont conservés temporairement en mémoire sur le serveur.", "voiceNote": "L’audio est envoyé au serveur pour la reconnaissance vocale.", "offlineTitle": "Le guide n’est pas connecté", "offlineBody": "Le service est indisponible. Vous pouvez accéder directement aux salles :", "errNetwork": "Impossible de joindre le guide. Réessayez.", "errTimeout": "Le délai de réponse est dépassé. Réessayez.", "errGeneric": "Une erreur s’est produite. Réessayez.", "errAsrUnavailable": "La saisie vocale est indisponible. Saisissez votre question.", "errMicDenied": "L’accès au microphone a été refusé.", "errVoiceUnsupported": "Ce navigateur ne prend pas en charge la saisie vocale.", "errAsr": "La reconnaissance vocale a échoué. Saisissez votre question.", "errTts": "La lecture audio a échoué.", "errTooLong": "Limitez votre question à 500 caractères.", "close": "Fermer le guide", "conversation": "Conversation avec le guide", "destinations": {"intro": "Aux frontières de demain · Prologue", "jiang": "Jiang World · Évaluation dynamique", "evidence": "Jiang World · Quatre résultats", "archive": "Archives des scénarios", "ov": "OpenValue / OV", "data": "VF-Map", "governance": "Gouvernance des valeurs", "institute": "AIGVD", "team": "Membres de l’équipe", "collaboration": "Réseau de collaboration", "other-teams": "Autres équipes"}, "suggestions": ["Par où commencer ?", "Quels sont les résultats de Jiang World ?", "Qu’est-ce qu’OpenValue ?"]}, "es": {"eyebrow": "GUÍA DE LA EXPOSICIÓN", "title": "Preguntar al guía", "subtitle": "Guía de la exposición", "online": "Guía conectado", "offline": "Sin conexión", "you": "TÚ", "guide": "GUÍA", "greeting": "Te acompaño por toda la exposición. Puedes preguntar sobre el prólogo, Jiang World, OpenValue, VF-Map, la gobernanza de valores, AIGVD o los equipos de investigación.", "placeholder": "Pregunta sobre la exposición…", "inputLabel": "Preguntar al guía de la exposición", "send": "Enviar mensaje", "micStart": "Iniciar entrada de voz", "micStop": "Detener entrada de voz", "thinking": "Consultando los materiales de la exposición…", "listening": "Escuchando… Pulsa de nuevo el micrófono para terminar.", "transcribing": "Transcribiendo…", "speaking": "Leyendo la respuesta…", "goto": "Abrir: {name}", "sources": "Fuentes", "readAloud": "Leer las respuestas en voz alta", "readAloudOn": "Detener lectura", "note": "Las conversaciones se conservan temporalmente en la memoria del servidor.", "voiceNote": "El audio se envía al servidor para el reconocimiento de voz.", "offlineTitle": "El guía no está conectado", "offlineBody": "El servicio no está disponible. Puedes acceder directamente a las salas:", "errNetwork": "No se puede conectar con el guía. Inténtalo de nuevo.", "errTimeout": "El guía ha tardado demasiado. Inténtalo de nuevo.", "errGeneric": "Se ha producido un error. Inténtalo de nuevo.", "errAsrUnavailable": "La entrada de voz no está disponible. Escribe tu pregunta.", "errMicDenied": "Se ha denegado el acceso al micrófono.", "errVoiceUnsupported": "Este navegador no admite la entrada de voz.", "errAsr": "El reconocimiento de voz ha fallado. Escribe tu pregunta.", "errTts": "La reproducción de voz ha fallado.", "errTooLong": "Limita tu pregunta a 500 caracteres.", "close": "Cerrar guía", "conversation": "Conversación con el guía", "destinations": {"intro": "Al filo del mañana · Prólogo", "jiang": "Jiang World · Evaluación dinámica", "evidence": "Jiang World · Cuatro hallazgos", "archive": "Archivo de escenarios", "ov": "OpenValue / OV", "data": "VF-Map", "governance": "Gobernanza de valores", "institute": "AIGVD", "team": "Miembros del equipo", "collaboration": "Red de colaboración", "other-teams": "Otros equipos"}, "suggestions": ["¿Por dónde empiezo?", "¿Qué descubrió Jiang World?", "¿Qué es OpenValue?"]}, "ru": {"eyebrow": "ГИД ПО ВЫСТАВКЕ", "title": "Спросить гида", "subtitle": "Гид по выставке", "online": "Гид подключён", "offline": "Не в сети", "you": "ВЫ", "guide": "ГИД", "greeting": "Я помогу вам познакомиться со всей выставкой. Спросите о прологе, Jiang World, OpenValue, VF-Map, управлении ценностями, AIGVD или исследовательских командах.", "placeholder": "Спросите о выставке…", "inputLabel": "Задать вопрос гиду", "send": "Отправить сообщение", "micStart": "Начать голосовой ввод", "micStop": "Остановить голосовой ввод", "thinking": "Изучаю материалы выставки…", "listening": "Слушаю… Нажмите на микрофон ещё раз, чтобы завершить.", "transcribing": "Распознавание речи…", "speaking": "Чтение ответа…", "goto": "Открыть: {name}", "sources": "Источники", "readAloud": "Читать ответы вслух", "readAloudOn": "Остановить чтение", "note": "Диалоги временно сохраняются в оперативной памяти сервера.", "voiceNote": "Аудио передаётся на сервер для распознавания речи.", "offlineTitle": "Гид не подключён", "offlineBody": "Сервис недоступен. Вы можете открыть залы напрямую:", "errNetwork": "Не удалось подключиться к гиду. Повторите попытку.", "errTimeout": "Время ожидания ответа истекло. Повторите попытку.", "errGeneric": "Произошла ошибка. Повторите попытку.", "errAsrUnavailable": "Голосовой ввод недоступен. Напишите вопрос.", "errMicDenied": "Доступ к микрофону запрещён.", "errVoiceUnsupported": "Браузер не поддерживает голосовой ввод.", "errAsr": "Не удалось распознать речь. Напишите вопрос.", "errTts": "Не удалось воспроизвести речь.", "errTooLong": "Вопрос должен содержать не более 500 символов.", "close": "Закрыть гида", "conversation": "Диалог с гидом", "destinations": {"intro": "Грань будущего · Пролог", "jiang": "Jiang World · Динамическая оценка", "evidence": "Jiang World · Четыре результата", "archive": "Архив сценариев", "ov": "OpenValue / OV", "data": "VF-Map", "governance": "Управление ценностями", "institute": "AIGVD", "team": "Участники команды", "collaboration": "Сеть сотрудничества", "other-teams": "Другие команды"}, "suggestions": ["С чего начать?", "Что показал эксперимент Jiang World?", "Что такое OpenValue?"]}, "ar": {"eyebrow": "دليل المعرض", "title": "اسأل الدليل", "subtitle": "دليل المعرض", "online": "الدليل متصل", "offline": "غير متصل", "you": "أنت", "guide": "الدليل", "greeting": "أرافقك في أنحاء المعرض. اسأل عن المقدمة أو Jiang World أو OpenValue أو VF-Map أو حوكمة القيم أو AIGVD أو فرق البحث.", "placeholder": "اسأل عن المعرض…", "inputLabel": "طرح سؤال على دليل المعرض", "send": "إرسال الرسالة", "micStart": "بدء الإدخال الصوتي", "micStop": "إيقاف الإدخال الصوتي", "thinking": "جارٍ مراجعة مواد المعرض…", "listening": "جارٍ الاستماع… اضغط على الميكروفون مرة أخرى للإنهاء.", "transcribing": "جارٍ تحويل الكلام إلى نص…", "speaking": "جارٍ قراءة الإجابة…", "goto": "افتح: {name}", "sources": "المصادر", "readAloud": "قراءة الإجابات بصوت عالٍ", "readAloudOn": "إيقاف القراءة", "note": "تُحفظ المحادثات مؤقتًا في ذاكرة الخادم.", "voiceNote": "يُرسل الصوت إلى الخادم للتعرف على الكلام.", "offlineTitle": "الدليل غير متصل", "offlineBody": "الخدمة غير متاحة. يمكنك الدخول مباشرة إلى القاعات:", "errNetwork": "تعذر الاتصال بالدليل. حاول مرة أخرى.", "errTimeout": "انتهت مهلة الإجابة. حاول مرة أخرى.", "errGeneric": "حدث خطأ. حاول مرة أخرى.", "errAsrUnavailable": "الإدخال الصوتي غير متاح. اكتب سؤالك.", "errMicDenied": "رُفض الإذن باستخدام الميكروفون.", "errVoiceUnsupported": "هذا المتصفح لا يدعم الإدخال الصوتي.", "errAsr": "تعذر التعرف على الكلام. اكتب سؤالك.", "errTts": "تعذر تشغيل الصوت.", "errTooLong": "يرجى ألا يتجاوز السؤال ٥٠٠ حرف.", "close": "إغلاق الدليل", "conversation": "محادثة مع دليل المعرض", "destinations": {"intro": "حافة الغد · المقدمة", "jiang": "Jiang World · التقييم الديناميكي", "evidence": "Jiang World · أربع نتائج", "archive": "أرشيف السيناريوهات", "ov": "OpenValue / OV", "data": "VF-Map", "governance": "حوكمة القيم", "institute": "AIGVD", "team": "أعضاء الفريق", "collaboration": "شبكة التعاون", "other-teams": "فرق أخرى"}, "suggestions": ["من أين أبدأ؟", "ماذا أظهرت تجربة Jiang World؟", "ما هو OpenValue؟"]}});
  STRINGS.en.close="Close guide"; STRINGS.en.conversation="Conversation with the exhibition guide";
  STRINGS.zh.close="关闭导览"; STRINGS.zh.conversation="与展览导览对话";
  STRINGS.en.destinations.institute="AIGVD"; STRINGS.en.destinations.team="Team members"; STRINGS.en.destinations["other-teams"]="Other teams";
  STRINGS.zh.destinations.team="团队成员"; STRINGS.zh.destinations["other-teams"]="其他团队";
  const T = STRINGS[LANG];

  // 服务端错误码 → 文案。未知码走通用提示，但码与 traceId 仍会显示出来。
  const ERROR_TEXT = {
    RATE_LIMITED: 'Too many questions right now. Please wait a moment and try again.',
    SESSION_LIMIT: 'This session has reached its question limit. Please refresh to ask again.',
    REQUEST_TIMEOUT: 'The guide took too long to answer. Please try again.',
    INDEX_STALE: 'The guide material is being updated. Please try again in a moment.',
    UPSTREAM_FAILED: 'The guide service is unavailable right now. Please try again.',
    NO_PROVIDER: 'The guide is not connected right now.',
    NO_EVIDENCE: 'Sorry — I can’t answer that from the exhibition material.'
  };

  const ERROR_TEXT_ZH = {
    RATE_LIMITED: '提问太频繁了，请稍后再试。',
    SESSION_LIMIT: '本次会话的提问次数已达上限，刷新页面后可继续。',
    REQUEST_TIMEOUT: '导览响应超时，请重试。',
    INDEX_STALE: '导览资料正在更新，请稍后再试。',
    UPSTREAM_FAILED: '导览服务暂时不可用，请重试。',
    NO_PROVIDER: '导览当前未连接。',
    NO_EVIDENCE: '抱歉，展陈资料里没有能回答这个问题的内容。'
  };

  const EXTRA_ERRORS={"fr": {"RATE_LIMITED": "Trop de questions. Patientez puis réessayez.", "SESSION_LIMIT": "La limite de cette session est atteinte. Actualisez la page.", "REQUEST_TIMEOUT": "Le délai de réponse est dépassé. Réessayez.", "INDEX_STALE": "Les documents sont en cours de mise à jour. Réessayez bientôt.", "UPSTREAM_FAILED": "Le service est indisponible. Réessayez.", "NO_PROVIDER": "Le guide n’est pas connecté.", "NO_EVIDENCE": "Les documents de l’exposition ne permettent pas de répondre à cette question."}, "es": {"RATE_LIMITED": "Hay demasiadas preguntas. Espera y vuelve a intentarlo.", "SESSION_LIMIT": "Se ha alcanzado el límite de esta sesión. Actualiza la página.", "REQUEST_TIMEOUT": "Se ha superado el tiempo de espera. Inténtalo de nuevo.", "INDEX_STALE": "Los materiales se están actualizando. Inténtalo más tarde.", "UPSTREAM_FAILED": "El servicio no está disponible. Inténtalo de nuevo.", "NO_PROVIDER": "El guía no está conectado.", "NO_EVIDENCE": "Los materiales de la exposición no permiten responder a esta pregunta."}, "ru": {"RATE_LIMITED": "Слишком много вопросов. Подождите и повторите попытку.", "SESSION_LIMIT": "Достигнут лимит этой сессии. Обновите страницу.", "REQUEST_TIMEOUT": "Время ожидания истекло. Повторите попытку.", "INDEX_STALE": "Материалы обновляются. Повторите попытку позже.", "UPSTREAM_FAILED": "Сервис недоступен. Повторите попытку.", "NO_PROVIDER": "Гид не подключён.", "NO_EVIDENCE": "В материалах выставки нет ответа на этот вопрос."}, "ar": {"RATE_LIMITED": "عدد الأسئلة كبير الآن. انتظر ثم حاول مرة أخرى.", "SESSION_LIMIT": "بلغت هذه الجلسة حد الأسئلة. أعد تحميل الصفحة.", "REQUEST_TIMEOUT": "انتهت مهلة الإجابة. حاول مرة أخرى.", "INDEX_STALE": "جارٍ تحديث المواد. حاول لاحقًا.", "UPSTREAM_FAILED": "الخدمة غير متاحة. حاول مرة أخرى.", "NO_PROVIDER": "الدليل غير متصل.", "NO_EVIDENCE": "لا تتضمن مواد المعرض ما يكفي للإجابة عن هذا السؤال."}};
  const ERRORS = EXTRA_ERRORS[LANG] || (LANG === "zh" ? ERROR_TEXT_ZH : ERROR_TEXT);

  // ------------------------------------------------------------------ 工具
  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v === null || v === undefined || v === false) continue;
        if (k === 'class') node.className = v;
        else if (k === 'text') node.textContent = v;
        else node.setAttribute(k, v === true ? '' : String(v));
      }
    }
    for (const child of [].concat(children || [])) {
      if (child === null || child === undefined) continue;
      node.append(child);
    }
    return node;
  }

  function withTimeout(ms) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), ms);
    return { signal: controller.signal, done: () => clearTimeout(timer) };
  }

  function sessionId() {
    try {
      let id = sessionStorage.getItem(SESSION_KEY);
      if (!id || !/^[A-Za-z0-9-]{8,64}$/.test(id)) {
        id = crypto.randomUUID();
        sessionStorage.setItem(SESSION_KEY, id);
      }
      return id;
    } catch {
      return undefined; // 隐私模式下拿不到 sessionStorage，就让服务端每次新建会话
    }
  }

  function isTimeout(err) {
    return err && err.name === 'AbortError';
  }

  // ------------------------------------------------------------------ 结构
  const statusEl = el('span', { class: 'agent-status', 'data-state': 'pending' }, [
    el('i', { 'aria-hidden': 'true' }),
    el('span', { text: '…' })
  ]);
  const logEl = el('div', {
    class: 'agent-log',
    id: 'agentLog',
    role: 'log',
    'aria-live': 'polite',
    'aria-relevant': 'additions',
    'aria-label': T.conversation
  });
  const micBtn = el('button', {
    class: 'agent-mic',
    type: 'button',
    'aria-label': T.micStart,
    'aria-pressed': 'false',
    title: T.micStart
  });
  micBtn.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15.25a3.75 3.75 0 0 0 3.75-3.75V6.75a3.75 3.75 0 1 0-7.5 0v4.75A3.75 3.75 0 0 0 12 15.25Z"/><path d="M5.75 11.25a6.25 6.25 0 0 0 12.5 0M12 17.5v3M8.75 20.5h6.5"/></svg>';
  const inputEl = el('input', {
    id: 'agentInput',
    type: 'text',
    maxlength: String(MAX_LEN),
    placeholder: T.placeholder,
    autocomplete: 'off',
    disabled: true
  });
  const sendBtn = el('button', {
    class: 'agent-send',
    type: 'submit',
    'aria-label': T.send,
    title: T.send,
    disabled: true,
    text: '↑'
  });
  const formEl = el('form', { class: 'agent-form', id: 'agentForm' }, [
    micBtn,
    el('label', { class: 'agent-sr', for: 'agentInput', text: T.inputLabel }),
    inputEl,
    sendBtn
  ]);
  const ttsBtn = el('button', {
    class: 'agent-tts',
    type: 'button',
    'aria-pressed': 'false',
    text: T.readAloud
  });
  const stateEl = el('p', { class: 'agent-state', role: 'status', 'aria-live': 'polite' });
  const offlineEl = el('div', { class: 'agent-offline', hidden: true });

  const closeBtn = el('button', {
    class: 'agent-close',
    type: 'button',
    'aria-label': T.close,
    title: T.close,
    text: '✕'
  });
  const panel = el('section', {
    id: 'agentPanel',
    class: 'agent',
    hidden: true,
    'aria-labelledby': 'agentTitle'
  }, [
    el('div', { class: 'agent-head' }, [
      el('div', {}, [el('p', { text: T.eyebrow }), el('h2', { id: 'agentTitle', text: T.title })]),
      statusEl,
      closeBtn
    ]),
    logEl,
    formEl,
    el('div', { class: 'agent-tools' }, [stateEl, ttsBtn])
  ]);

  // 目录末尾入口：图标、标题和呼吸环。
  const launcher = el('button', {
    class: 'agent-launcher',
    type: 'button',
    'aria-expanded': 'false',
    'aria-controls': 'agentPanel'
  }, [
    el('span', { class: 'agent-launcher-halo', 'aria-hidden': 'true' }),
    el('span', { class: 'agent-launcher-avatar', 'aria-hidden': 'true' }),
    el('span', { class: 'agent-launcher-text' }, [
      el('span', { class: 'agent-launcher-label', text: T.title }),
      el('span', { class: 'agent-launcher-sub', text: T.eyebrow })
    ])
  ]);
  mount.dir=LANG==='ar'?'rtl':'ltr';
  mount.dataset.curated='';
  mount.append(el('div', { class: 'agent-dock' }, [launcher, panel]));

  // ------------------------------------------------------------------ 状态
  let online = false;
  let busy = false;
  let ttsOn = false;
  let micAvailable = false;
  let capture = null;
  let recTimer = 0;
  let audio = null;
  let token = 0; // 防止过期响应覆盖新消息

  // ------------------------------------------------------------------ 抽屉
  function openPanel() {
    if (!panel.hidden) return;
    try {sessionStorage.setItem('aigvd-guide-open','1')} catch(_) {}
    panel.hidden = false;
    launcher.hidden = true;
    launcher.setAttribute('aria-expanded', 'true');
    // 直接聚焦输入框，避免关闭按钮被程序化聚焦后出现难看的焦点框
    if (online && !inputEl.disabled) inputEl.focus({ preventScroll: true });
    else closeBtn.focus({ preventScroll: true });
    if (isNearBottom()) scrollToEnd();
  }

  function closePanel() {
    if (panel.hidden) return;
    try {sessionStorage.removeItem('aigvd-guide-open')} catch(_) {}
    panel.hidden = true;
    launcher.hidden = false;
    launcher.setAttribute('aria-expanded', 'false');
    launcher.focus({ preventScroll: true });
  }

  launcher.addEventListener('click', openPanel);
  closeBtn.addEventListener('click', closePanel);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) {
      e.preventDefault();
      closePanel();
    }
  });

  function setStatus(state, text) {
    statusEl.dataset.state = state;
    statusEl.lastElementChild.textContent = text;
  }

  function setState(text, tone) {
    stateEl.textContent = text || '';
    stateEl.dataset.tone = tone || '';
  }

  function updateControls() {
    const usable = online && !busy;
    inputEl.disabled = !online;
    sendBtn.disabled = !usable || !inputEl.value.trim();
    micBtn.disabled = !online || busy || !micAvailable;
    micBtn.title = !micAvailable ? T.errAsrUnavailable : capture ? T.micStop : T.micStart;
  }

  // 错误码与 traceId 一并显示，方便访客报障、后台按 id 定位。
  function addCode(code, traceId) {
    return null;
  }

  function scrollToEnd() {
    logEl.scrollTop = logEl.scrollHeight;
  }

  // 只有原本就贴着底部时才自动滚动；正在往上读旧内容时不打扰。
  function isNearBottom() {
    return logEl.scrollHeight - logEl.scrollTop - logEl.clientHeight <= 56;
  }

  // ------------------------------------------------------------------ 消息
  function addMessage(role, text, extra) {
    const stick = isNearBottom();
    const node = el('div', { class: 'agent-msg ' + role });
    node.append(el('small', { text: role === 'user' ? T.you : T.guide }));
    node.append(el('p', { text }));
    if (extra) node.append(extra);
    logEl.append(node);
    if (!stick) return node;

    // 长回答整条比可视区还高时，贴到它的开头，而不是跳到结尾让人往回滚。
    if (role.startsWith('assistant') && node.offsetHeight > logEl.clientHeight) {
      logEl.scrollTop += node.getBoundingClientRect().top - logEl.getBoundingClientRect().top;
    } else {
      scrollToEnd();
    }
    return node;
  }

  function addChips(items, onPick) {
    if (!items || !items.length) return null;
    const box = el('div', { class: 'agent-chips' });
    for (const item of items.slice(0, 4)) {
      const btn = el('button', { type: 'button', text: item });
      btn.addEventListener('click', () => onPick(item));
      box.append(btn);
    }
    return box;
  }

  function addGoto(dest) {
    const name = T.destinations[dest];
    if (!name) return null;
    const btn = el('button', {
      class: 'agent-goto',
      type: 'button',
      text: T.goto.replace('{name}', name)
    });
    btn.addEventListener('click', () => navigate(dest));
    return btn;
  }

  function addSources(list) {
    const sourceDest = {'exhibit-prologue':'intro','exhibit-jiang':'jiang','exhibit-ov':'ov','exhibit-vfmap':'data','exhibit-ivd':'governance','exhibit-institute':'institute','exhibit-teams':'other-teams','exhibit-team':'team','exhibit-collaboration':'collaboration','exhibit-archive':'archive'};
    const labels=(list||[]).map(id=>sourceDest[id]?T.destinations[sourceDest[id]]:(/^preprint-fig-/.test(id)?({zh:'预印本 · 图 ',en:'Preprint · Fig. ',fr:'Prépublication · Fig. ',es:'Prepublicación · Fig. ',ru:'Препринт · Рис. ',ar:'النسخة الأولية · الشكل '}[LANG]+id.slice(-2).toUpperCase()):SOURCE_LABELS[id])).filter(Boolean);
    return labels.length ? el('div',{class:'agent-sources',text:T.sources+': '+labels.join(' · ')}) : null;
  }

  function disableOldChips() {
    logEl.querySelectorAll('.agent-chips button').forEach((b) => (b.disabled = true));
  }

  // ------------------------------------------------------------------ 跳转
  // 首选：星图 iframe（父页面提供 window.aigvdSolar），先飞过去再切展项；
  // 回退：旧星图的 .space-tag（已绑 flyTo）；再不行就直接改 hash。
  const MAP_DESTS = ['jiang', 'ov', 'data', 'governance', 'institute', 'other-teams'];

  function navigate(dest) {
    if(!Object.hasOwn(T.destinations,dest)) return;
    closePanel();
    location.hash=dest;
  }

  // ------------------------------------------------------------------ 对话
  async function ask(text) {
    const message = (text || '').trim();
    if (!message || busy || !online) return;
    if (message.length > MAX_LEN) {
      setState(T.errTooLong, 'error');
      return;
    }

    const mine = ++token;
    disableOldChips();
    addMessage('user', message);
    inputEl.value = '';
    busy = true;
    setState('');
    updateControls();
    const pending = addMessage('assistant pending', T.thinking);

    const guard = withTimeout(CHAT_TIMEOUT_MS);
    try {
      const res = await fetch(API + '/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, lang: LANG, sessionId: sessionId() }),
        signal: guard.signal
      });
      const data = await res.json().catch(() => ({}));
      if (mine !== token) return; // 已有更新的请求，丢弃本次结果

      if (!res.ok) {
        if (data && data.code === 'NO_PROVIDER') { pending.remove(); return goOffline(); }
        const failure = new Error(data && data.code ? data.code : 'http_' + res.status);
        failure.code = data && data.code;
        failure.traceId = data && data.traceId;
        throw failure;
      }

      pending.remove();

      // 拒答是显式结果：独立样式、不挂引用、不触发跳转。
      if (data.kind === 'refusal') {
        const text = typeof data.reply === 'string' && data.reply.trim() ? data.reply.trim() : T.errGeneric;
        addMessage('assistant refusal', text, addCode(data.code, data.traceId));
        return;
      }

      const reply = typeof data.reply === 'string' && data.reply.trim() ? data.reply.trim() : T.errGeneric;
      // 导航是“待提交动作”：答案先渲染，访客按按钮才真的跳。
      const dest = data.pendingAction && data.pendingAction.hall
        ? data.pendingAction.hall
        : data.context && data.context.action === 'navigate'
          ? data.context.destination
          : '';
      const extras = el('div', {}, [
        addGoto(dest),
        addSources(data.sources),
        addChips(data.suggestions, (q) => ask(q))
      ]);
      addMessage('assistant', reply, extras);
      if (ttsOn) speak(reply);
    } catch (err) {
      if (mine !== token) return;
      pending.remove();
      const code = err && err.code;
      const text2 = ERRORS[code] || (isTimeout(err) ? T.errTimeout : T.errNetwork);
      addMessage('assistant error', text2, addCode(code, err && err.traceId));
      setState(text2, 'error');
    } finally {
      guard.done();
      if (mine === token) {
        busy = false;
        updateControls();
      }
    }
  }

  // ------------------------------------------------------------------ 语音输入
  // DeepSeek ASR 只接受 16-bit PCM WAV / Ogg Opus，而 MediaRecorder 产出的是 WebM，所以自己编码 WAV。
  function encodeWav(samples, rate) {
    const view = new DataView(new ArrayBuffer(44 + samples.length * 2));
    const str = (offset, text) => { for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i)); };
    str(0, 'RIFF'); view.setUint32(4, 36 + samples.length * 2, true); str(8, 'WAVE');
    str(12, 'fmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
    view.setUint32(24, rate, true); view.setUint32(28, rate * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true);
    str(36, 'data'); view.setUint32(40, samples.length * 2, true);
    for (let i = 0, o = 44; i < samples.length; i++, o += 2) {
      const s = Math.max(-1, Math.min(1, samples[i]));
      view.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    }
    return new Blob([view], { type: 'audio/wav' });
  }

  function downsample(input, from, to) {
    if (to >= from) return input;
    const ratio = from / to;
    const out = new Float32Array(Math.floor(input.length / ratio));
    for (let i = 0; i < out.length; i++) {
      const start = Math.floor(i * ratio);
      const end = Math.min(Math.floor((i + 1) * ratio), input.length);
      let sum = 0;
      for (let j = start; j < end; j++) sum += input[j];
      out[i] = sum / Math.max(1, end - start);
    }
    return out;
  }

  function setListening(on) {
    micBtn.classList.toggle('is-listening', on);
    formEl.classList.toggle('is-listening', on);
    micBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    micBtn.setAttribute('aria-label', on ? T.micStop : T.micStart);
    if (on) setState(T.listening);
    updateControls();
  }

  function stopRecording() {
    clearTimeout(recTimer);
    recTimer = 0;
    if (capture) capture.stop();
  }

  async function toggleMic() {
    if (capture) {
      stopRecording();
      return;
    }
    if (!micAvailable) {
      setState(T.errAsrUnavailable, 'error');
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setState(T.errVoiceUnsupported, 'error');
      return;
    }
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setState(T.errMicDenied, 'error');
      return;
    }

    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) {
      stream.getTracks().forEach((t) => t.stop());
      setState(T.errVoiceUnsupported, 'error');
      return;
    }

    const ctx = new Ctx();
    const source = ctx.createMediaStreamSource(stream);
    const node = ctx.createScriptProcessor(4096, 1, 1);
    const mute = ctx.createGain();
    const frames = [];
    mute.gain.value = 0;
    node.onaudioprocess = (e) => frames.push(new Float32Array(e.inputBuffer.getChannelData(0)));
    source.connect(node);
    node.connect(mute);
    mute.connect(ctx.destination);

    capture = {
      stop() {
        if (!capture) return;
        capture = null;
        node.onaudioprocess = null;
        try { source.disconnect(); node.disconnect(); mute.disconnect(); } catch {}
        ctx.close().catch(() => {});
        stream.getTracks().forEach((t) => t.stop());
        setListening(false);
        finishRecording(frames, ctx.sampleRate);
      }
    };

    setListening(true);

    recTimer = setTimeout(stopRecording, REC_MAX_MS);
  }

  async function finishRecording(frames, rate) {
    const total = frames.reduce((n, f) => n + f.length, 0);
    const merged = new Float32Array(total);
    let offset = 0;
    for (const frame of frames) { merged.set(frame, offset); offset += frame.length; }
    const blob = encodeWav(downsample(merged, rate, 16000), 16000);
    if (!blob.size) {
      setState('');
      return;
    }
    setState(T.transcribing);
    const guard = withTimeout(ASR_TIMEOUT_MS);
    try {
      const res = await fetch(API + '/asr?lang=' + LANG, {
        method: 'POST',
        headers: { 'Content-Type': 'audio/wav' },
        body: blob,
        signal: guard.signal
      });
      const data = await res.json().catch(() => ({}));
      const text = typeof data.text === 'string' ? data.text.trim() : '';
      if (!res.ok || !text) throw new Error(data.error || 'asr_failed');
      setState('');
      ask(text);
    } catch {
      // 语音链路不做兜底，失败必须让访客看见
      setState(T.errAsr, 'error');
    } finally {
      guard.done();
    }
  }

  // ------------------------------------------------------------------ 朗读
  async function speak(text) {
    if (!ttsOn) return;
    stopAudio();
    setState(T.speaking);
    const guard = withTimeout(TTS_TIMEOUT_MS);
    try {
      const res = await fetch(API + '/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text.slice(0, 1500) }),
        signal: guard.signal
      });
      if (!res.ok) throw new Error('tts_' + res.status);
      const url = URL.createObjectURL(await res.blob());
      audio = new Audio(url);
      audio._objectUrl = url;                 // stopAudio() 要靠它释放 blob
      audio.addEventListener('ended', () => {
        URL.revokeObjectURL(url);
        // 可能已经切换到另一段朗读，别把新的 audio 清掉、也别覆盖它的状态
        if (audio && audio._objectUrl === url) {
          audio = null;
          setState('');
        }
      });
      await audio.play();
    } catch {
      if (audio) stopAudio();                 // play() 失败时 audio 已创建，URL 也要释放
      setState(T.errTts, 'error');
    } finally {
      guard.done();
    }
  }

  function stopAudio() {
    if (!audio) return;
    audio.pause();
    if (audio._objectUrl) {
      URL.revokeObjectURL(audio._objectUrl);
      audio._objectUrl = '';
    }
    audio = null;
    setState('');
  }

  function toggleTts() {
    ttsOn = !ttsOn;
    ttsBtn.setAttribute('aria-pressed', String(ttsOn));
    ttsBtn.textContent = ttsOn ? T.readAloudOn : T.readAloud;
    if (!ttsOn) stopAudio();
  }

  // ------------------------------------------------------------------ 离线兜底
  // 服务不可用时不能让访客失去入口：把被删掉的 DESTINATIONS 列表以静态链接形式放回来。
  function goOffline() {
    stopAudio();                               // 服务断了就别继续朗读旧回复
    online = false;
    busy = false;
    disableOldChips();
    setStatus('offline', T.offline);
    offlineEl.replaceChildren(
      el('b', { text: T.offlineTitle }),
      el('span', { text: T.offlineBody })
    );
    const ul = el('ul');
    for (const [dest, name] of Object.entries(T.destinations)) {
      ul.append(el('li', {}, [el('a', { href: '#' + dest, 'data-agent-dest':dest }, [el('span', { text: name }), el('span', { text: '↗' })])]));
    }
    offlineEl.append(ul);
    ul.addEventListener('click', e=>{const a=e.target.closest('a[data-agent-dest]');if(a){e.preventDefault();navigate(a.dataset.agentDest)}});
    offlineEl.hidden = false;
    // 放进消息流最前面：离线提示优先可见，且随消息流滚动，不会把输入框顶出视口
    logEl.prepend(offlineEl);
    logEl.scrollTop = 0;
    ttsBtn.disabled = true;
    updateControls();
  }

  // ------------------------------------------------------------------ 事件
  formEl.addEventListener('submit', (e) => {
    e.preventDefault();
    ask(inputEl.value);
  });
  inputEl.addEventListener('input', updateControls);
  micBtn.addEventListener('click', toggleMic);
  ttsBtn.addEventListener('click', toggleTts);

  // ------------------------------------------------------------------ 启动
  (async function init() {
    addMessage('assistant', T.greeting, addChips(T.suggestions, (q) => ask(q)));

    try {if(sessionStorage.getItem('aigvd-guide-open')==='1')openPanel()} catch(_) {}
    if(location.protocol==='file:' || mount.dataset.offline==='true') return goOffline();
    const guard = withTimeout(HEALTH_TIMEOUT_MS);
    try {
      const res = await fetch(API + '/health', { signal: guard.signal });
      const data = await res.json();
      if (!res.ok || !data.ok || !Array.isArray(data.providers) || !data.providers.length) {
        return goOffline();
      }
      online = true;
      micAvailable = Boolean(data.asr);
      setStatus('online', T.online);
      ttsBtn.disabled = !data.tts;
      updateControls();
    } catch {
      goOffline();
    } finally {
      guard.done();
    }
  })();
})();
