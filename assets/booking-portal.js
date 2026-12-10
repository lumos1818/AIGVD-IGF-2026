(()=>{
'use strict';
const labels={"zh": ["一对一预约", "返回展厅", "在线预约尚未启用。您可以查看预约流程；当前页面不会发送申请。", "在线预约尚未启用", ""], "en": ["1:1 booking", "Back to the exhibition", "Online booking is not active. You can preview the booking process; this page will not send a request.", "Booking is not active", ""], "fr": ["Rendez-vous 1:1", "Retour à l’exposition", "La réservation en ligne n’est pas activée. Vous pouvez consulter le parcours ; aucune demande ne sera envoyée.", "Réservation non activée", "Le formulaire est disponible en anglais et en chinois. Il est affiché ici en anglais."], "es": ["Reserva 1:1", "Volver a la exposición", "Las reservas en línea aún no están activas. Puedes consultar el proceso; esta página no enviará ninguna solicitud.", "Reservas no activas", "El formulario está disponible en inglés y chino. Aquí se muestra en inglés."], "ru": ["Встреча 1:1", "Вернуться на выставку", "Онлайн-запись пока не включена. Можно ознакомиться с формой; заявка с этой страницы не отправляется.", "Запись пока недоступна", "Форма доступна на английском и китайском. Здесь показана английская версия."], "ar": ["حجز لقاء فردي", "العودة إلى المعرض", "الحجز عبر الإنترنت غير مفعّل حاليًا. يمكنك الاطلاع على خطوات الحجز؛ لن تُرسل هذه الصفحة أي طلب.", "الحجز غير مفعّل", "النموذج متاح بالإنجليزية والصينية. يُعرض هنا بالإنجليزية."]},params=new URLSearchParams(location.search),requested=params.get('lang')||'en',lang=labels[requested]?requested:'en',text=labels[lang];
document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';document.title='AIGVD · '+text[0];
document.getElementById('visitTitle').textContent=text[0];document.getElementById('visitStatus').textContent=text[2];document.getElementById('visitLanguageNote').textContent=text[4];
const back=document.getElementById('visitReturn');back.textContent='← '+text[1];
const fallback=new URL('site/'+(lang==='zh'?'zh':'en')+'.html?lang='+lang+'#hub',location.href);
let target=fallback;try{const u=new URL(params.get('return')||fallback.href,location.href);if(u.origin===location.origin&&u.protocol===location.protocol&&/(?:^|\/)(?:index|en|zh)\.html$/.test(u.pathname))target=u}catch(_){}
back.href=target.href;
const frame=document.getElementById('bookingFrame');frame.title=text[0];
function guard(){
 let d;try{d=frame.contentDocument;if(!d)return}catch(_){return}
 const final=d.getElementById('visitFinal');if(final){const lock=()=>{if(!final.disabled)final.disabled=true;if(final.textContent!==text[3])final.textContent=text[3]};lock();new MutationObserver(lock).observe(final,{attributes:true,attributeFilter:['disabled'],childList:true});}
 const note=d.getElementById('visitFinalNote');if(note)note.textContent=text[2];
 d.addEventListener('click',event=>{if(event.target.closest('#visitFinal')){event.preventDefault();event.stopImmediatePropagation()}},true);
 // Keep the original form fields and navigation; only its final network action is disabled in this preview.
}
frame.addEventListener('load',guard);
frame.src='booking.html?lang='+(lang==='zh'?'zh':'en');
})();