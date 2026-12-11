(()=>{
'use strict';
const labels={"zh":["一对一预约","返回展厅","请选择三个方便的时间。研究团队将通过邮件确认其中一个时间。","在线预约尚未启用",""],"en":["1:1 booking","Back to the exhibition","Select three preferred times. Our team will confirm one by email.","Booking is not active",""],"fr":["Rendez-vous 1:1","Retour à l’exposition","Sélectionnez trois créneaux. Notre équipe en confirmera un par e-mail.","Réservation non activée","Le formulaire est disponible en anglais et en chinois. Il est affiché ici en anglais."],"es":["Reserva 1:1","Volver a la exposición","Selecciona tres horarios. Nuestro equipo confirmará uno por correo electrónico.","Reservas no activas","El formulario está disponible en inglés y chino. Aquí se muestra en inglés."],"ru":["Встреча 1:1","Вернуться на выставку","Выберите три удобных времени. Наша команда подтвердит одно из них по электронной почте.","Запись пока недоступна","Форма доступна на английском и китайском. Здесь показана английская версия."],"ar":["حجز لقاء فردي","العودة إلى المعرض","اختر ثلاثة أوقات مناسبة. سيؤكد فريقنا أحدها عبر البريد الإلكتروني.","الحجز غير مفعّل","النموذج متاح بالإنجليزية والصينية. يُعرض هنا بالإنجليزية."]},params=new URLSearchParams(location.search),requested=params.get('lang')||'en',lang=labels[requested]?requested:'en',text=labels[lang];
const loading={"zh":"正在加载预约表单…","en":"Loading booking form…","fr":"Chargement du formulaire…","es":"Cargando el formulario…","ru":"Загрузка формы записи…","ar":"جارٍ تحميل نموذج الحجز…"};
document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';document.title='AIGVD · '+text[0];
document.getElementById('visitTitle').textContent=text[0];document.getElementById('visitStatus').textContent=loading[lang];document.getElementById('visitLanguageNote').textContent=text[4];
const back=document.getElementById('visitReturn');back.textContent='← '+text[1];
const fallback=new URL('site/'+(lang==='zh'?'zh':'en')+'.html?lang='+lang+'#hub',location.href);
let target=fallback;try{const u=new URL(params.get('return')||fallback.href,location.href);if(u.origin===location.origin&&u.protocol===location.protocol&&/(?:^|\/)(?:index|en|zh)\.html$/.test(u.pathname))target=u}catch(_){}
back.href=target.href;
const frame=document.getElementById('bookingFrame');frame.title=text[0];
// The booking page handles validation, submission and delivery status itself.
// Do not disable its submit button or intercept its click events.
frame.addEventListener('load',()=>{
 const status=document.getElementById('visitStatus');
 try{
  const endpoint=String(frame.contentWindow.AIGVD_BOOKING_CONFIG?.formEndpoint||'').trim();
  status.textContent=/^https:\/\/formspree\.io\/f\/[a-zA-Z0-9]+$/.test(endpoint)?text[2]:text[3];
 }catch(_){status.textContent=text[3]}
});
frame.src='booking.html?lang='+(lang==='zh'?'zh':'en')+'&v=20261211-portal-fix';
})();
