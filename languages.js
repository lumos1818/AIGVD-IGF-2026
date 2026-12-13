(() => {
const locales={"en": ["English", "Language", "Edge of Tomorrow", "Research map", "Jiang World", "AIGVD", "About us", "Research exhibition", "Explore AI value formation, from a simulated decision to the evidence and governance that follow.", "Open the research map", "Start Jiang World", "Read the research findings", "OpenValue: from model experience to human governance.", "VF-Map: explore governance across the AI lifecycle.", "Internal Value Development: how experience can shape values over time.", "Full research text is currently available in English and Simplified Chinese.", "en"], "zh": ["简体中文", "语言", "明日边缘", "展厅导览", "蒋女士的多重宇宙", "研究院", "关于我们", "研究展厅", "从一场模拟决策出发，探索 AI 价值形成及其背后的证据与治理。", "打开研究地图", "进入蒋女士的多重宇宙", "查看实验发现", "OpenValue：从模型体验到人类治理。", "VF-Map：探索 AI 生命周期中的治理。", "内部价值发展：体验如何逐步塑造价值。", "研究全文目前提供英文和简体中文。", "zh-Hans"], "fr": ["Français", "Langue", "Aux frontières de demain", "Carte de recherche", "Jiang World", "Institut", "À propos", "Exposition de recherche", "Explorez la formation des valeurs de l’IA, d’une décision simulée aux éléments probants et aux mécanismes de gouvernance qui en découlent.", "Ouvrir la carte de recherche", "Lancer Jiang World", "Lire les résultats", "OpenValue : de l’expérience du modèle à la gouvernance humaine.", "VF-Map : la gouvernance tout au long du cycle de vie de l’IA.", "Développement interne des valeurs : comment l’expérience peut façonner les valeurs au fil du temps.", "Les textes de recherche complets sont disponibles en anglais et en chinois simplifié.", "fr"], "es": ["Español", "Idioma", "Al filo del mañana", "Mapa de investigación", "Jiang World", "Instituto", "Quiénes somos", "Exposición de investigación", "Explora cómo se forman los valores de la IA, desde una decisión simulada hasta la evidencia y la gobernanza que le siguen.", "Abrir el mapa de investigación", "Iniciar Jiang World", "Consultar los resultados", "OpenValue: de la experiencia del modelo a la gobernanza humana.", "VF-Map: explora la gobernanza a lo largo del ciclo de vida de la IA.", "Desarrollo interno de valores: cómo la experiencia puede moldear los valores con el tiempo.", "Los textos de investigación completos están disponibles en inglés y chino simplificado.", "es"], "ru": ["Русский", "Язык", "Грань будущего", "Карта исследований", "Jiang World", "Институт", "О нас", "Исследовательская выставка", "Узнайте, как формируются ценности ИИ: от смоделированного решения до анализа свидетельств и механизмов управления.", "Открыть карту исследований", "Запустить Jiang World", "Посмотреть результаты", "OpenValue: от опыта модели к управлению с участием людей.", "VF-Map: управление на протяжении жизненного цикла ИИ.", "Внутреннее развитие ценностей: как опыт может со временем формировать ценности.", "Полные тексты исследований доступны на английском и упрощённом китайском языках.", "ru"], "ar": ["العربية", "اللغة", "حافة الغد", "خريطة الأبحاث", "Jiang World", "المعهد", "من نحن", "معرض الأبحاث", "استكشف كيف تتشكل قيم الذكاء الاصطناعي، بدءًا من قرار في محاكاة وصولًا إلى الأدلة وآليات الحوكمة المترتبة عليه.", "افتح خريطة الأبحاث", "ابدأ Jiang World", "اطّلع على نتائج البحث", "OpenValue: من تجربة النموذج إلى الحوكمة البشرية.", "VF-Map: استكشف الحوكمة على امتداد دورة حياة الذكاء الاصطناعي.", "التطور الداخلي للقيم: كيف يمكن للتجربة أن تشكّل القيم بمرور الوقت.", "تتوفر النصوص البحثية الكاملة بالإنجليزية والصينية المبسطة.", "ar"]};
const param=new URLSearchParams(location.search).get('lang');
const languageKey='aigvd-igf-language';
const base=location.pathname.endsWith('/zh.html')?'zh':'en';
const lang=Object.hasOwn(locales,param)?param:base;
const l=locales[lang], picker=document.querySelector('#siteLang');
const vfFrame=document.getElementById('vfFrame');
window.addEventListener('message',event=>{
 if(event.source!==vfFrame?.contentWindow||event.data?.type!=='aigvd-vf-matrix'||vfFrame.closest('section')?.hidden)return;
 const header=document.querySelector('header.top');
 const margin=Math.max(0,header?.getBoundingClientRect().bottom||0)+12;
 const y=vfFrame.getBoundingClientRect().top-margin;
 if(Math.abs(y)>8)window.scrollBy({top:y,behavior:'instant'});
});
const alternate=lang!=='en'&&lang!=='zh';
const translateNav=['intro','hub','jiang','institute','team'];
const switchLink = target => {
 const next=new URL(target==='zh'?'zh.html':'en.html',location.href);
 next.search=location.search;
 next.searchParams.set('lang',target);
 next.hash=location.hash;
 return next.href;
};
for(const [code,labels] of Object.entries(locales)){
 const option=new Option(labels[0],code);option.lang=labels[16];picker.add(option);
}
try { localStorage.setItem(languageKey,lang); } catch (_) {}
picker.value=lang;picker.setAttribute('aria-label',l[1]);
picker.addEventListener('change',()=>location.assign(switchLink(picker.value)));
translateNav.slice(0,4).forEach((id,i)=>{const a=document.querySelector('.nav a[data-nav="'+id+'"]');if(a){a.dataset.curated='';a.textContent=l[i+2];}});
if(!alternate) return;
document.documentElement.lang=l[16];
})();


// One localized booking link in the main navigation.
(()=>{if(document.getElementById('bookingNavigationScript'))return;const s=document.createElement('script');s.id='bookingNavigationScript';s.src=new URL('assets/booking-navigation.js',document.currentScript.src).href;document.head.append(s)})();

// Load the localized video card only on the exhibition entry page.
(()=>{if(!document.querySelector('#intro .celestial-hero'))return;const s=document.createElement('script');s.src=new URL('assets/edge-video.js?v=1',document.currentScript.src).href;document.head.append(s)})();
