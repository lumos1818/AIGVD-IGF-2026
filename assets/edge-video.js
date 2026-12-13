(() => {
  'use strict';
  const intro=document.getElementById('intro');
  const hero=intro?.querySelector('.celestial-hero');
  if (!hero || document.getElementById('igf-edge-video')) return;
  const translations={
    zh:['AIGVD 介绍短片','播放 AIGVD 介绍短片','关闭','在 YouTube 上观看'],
    en:['Meet AIGVD','Play the AIGVD introduction video','Close','Watch on YouTube'],
    fr:['Découvrir l’AIGVD','Lire la vidéo de présentation de l’AIGVD','Fermer','Regarder sur YouTube'],
    es:['Conoce AIGVD','Reproducir el vídeo de presentación de AIGVD','Cerrar','Ver en YouTube'],
    ru:['Знакомство с AIGVD','Воспроизвести видео об AIGVD','Закрыть','Смотреть на YouTube'],
    ar:['تعرّف على AIGVD','تشغيل الفيديو التعريفي عن AIGVD','إغلاق','شاهد على يوتيوب']
  };
  const requested=new URLSearchParams(location.search).get('lang');
  const lang=Object.hasOwn(translations,requested)?requested:location.pathname.endsWith('/zh.html')?'zh':'en';
  const [label,playLabel,closeLabel,externalLabel]=translations[lang];
  const style=document.createElement('style');
  style.textContent=`
  #intro .igf-edge-layout{display:grid;grid-template-columns:minmax(0,1fr) minmax(220px,31%);gap:clamp(24px,4vw,64px);align-items:center;position:relative;direction:ltr}
  #intro .igf-edge-layout>.cover-head{min-width:0}
  #intro .igf-edge-layout>.cover-head[dir=rtl]{text-align:right}
  #igf-edge-video{box-sizing:border-box;display:block;width:100%;max-width:390px;justify-self:end;margin:0;padding:0;border:1px solid #77728f;border-radius:14px;overflow:hidden;color:#f3f0ff;background:#141426;text-align:center;font:inherit;cursor:pointer;box-shadow:0 12px 35px #07061536;transition:transform .2s,border-color .2s}
  #igf-edge-video:hover{transform:translateY(-2px);border-color:#cec3ef}
  #igf-edge-video:focus-visible,#igf-edge-dialog :focus-visible{outline:2px solid #ba9cf7;outline-offset:3px}
  .igf-edge-cover{display:block;position:relative;aspect-ratio:16/9;overflow:hidden;background:#101020}
  .igf-edge-cover img{display:block;width:100%;height:100%;object-fit:cover}
  .igf-edge-play{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);direction:ltr;display:grid;place-items:center;width:48px;height:48px;border:1px solid #f4f0ff;border-radius:50%;background:#12101b9e;color:#fff}
  .igf-edge-play svg{width:18px;height:18px;margin-left:2px}
  .igf-edge-caption{display:block;padding:12px 12px 13px;line-height:1.4;font-size:clamp(13px,1.25vw,16px);border-top:1px solid #ada1ce40}
  #igf-edge-dialog{width:min(880px,calc(100% - 28px));max-width:none;box-sizing:border-box;max-height:calc(100dvh - 24px);margin:auto;padding:12px 14px 14px;border:1px solid #81729b;border-radius:14px;color:#f3f0ff;background:#141426;overflow:auto}
  #igf-edge-dialog::backdrop{background:#080710d9}
  .igf-edge-bar{display:flex;gap:12px;align-items:center;justify-content:space-between;margin:0 0 9px}
  .igf-edge-bar h2{font-size:1rem;margin:0;line-height:1.35;color:inherit}
  .igf-edge-close{background:transparent;color:inherit;border:0;border-radius:6px;font-size:24px;line-height:1;width:44px;height:44px;flex:none;cursor:pointer}
  .igf-edge-frame{display:block;width:100%;aspect-ratio:16/9;background:#090913;border:0}
  .igf-edge-external{display:inline-block;margin-top:11px;color:#ddd0ff;text-decoration:underline}
  @media(max-width:820px){#intro .igf-edge-layout{grid-template-columns:minmax(0,1fr);gap:12px}#igf-edge-video{justify-self:start;width:min(100%,350px)}#intro .igf-edge-layout[dir=rtl] #igf-edge-video{justify-self:end}}
  @media(max-height:540px) and (orientation:landscape){#igf-edge-dialog{width:min(880px,calc(100% - 28px),calc((100dvh - 108px) * 16 / 9));min-width:min(340px,calc(100% - 28px))}}
  @media(prefers-reduced-motion:reduce){#igf-edge-video{transition:none}}
  `;
  document.head.append(style);
  const layout=document.createElement('div');
  layout.className='igf-edge-layout';layout.dir=lang==='ar'?'rtl':'ltr';
  if (lang==='ar') hero.dir='rtl';
  hero.before(layout);layout.append(hero);
  const button=document.createElement('button');
  button.id='igf-edge-video';button.type='button';button.dir=layout.dir;
  button.setAttribute('aria-label',playLabel);
  button.setAttribute('aria-haspopup','dialog');
  button.setAttribute('aria-controls','igf-edge-dialog');
  const cover=document.createElement('span');cover.className='igf-edge-cover';cover.setAttribute('aria-hidden','true');
  const still=document.createElement('img');
  still.alt='';still.width=320;still.height=180;still.decoding='async';
  still.src=new URL('aigvd-film-frame-92.webp',document.currentScript.src).href;
  const icon=document.createElement('span');icon.className='igf-edge-play';
  icon.innerHTML='<svg viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg" focusable="false"><path fill="currentColor" d="M5 2v16l13-8Z"/></svg>';
  cover.append(still,icon);
  const caption=document.createElement('span');caption.className='igf-edge-caption';caption.textContent=label;
  button.append(cover,caption);layout.append(button);
  const dialog=document.createElement('dialog');
  dialog.id='igf-edge-dialog';dialog.dir=layout.dir;dialog.setAttribute('aria-labelledby','igf-edge-title');
  const bar=document.createElement('div');bar.className='igf-edge-bar';
  const title=document.createElement('h2');title.id='igf-edge-title';title.textContent=label;
  const close=document.createElement('button');close.className='igf-edge-close';close.type='button';close.autofocus=true;close.textContent='×';close.setAttribute('aria-label',closeLabel);
  bar.append(title,close);
  const external=document.createElement('a');external.className='igf-edge-external';external.href='https://youtu.be/sTD89PXm6LU';external.target='_blank';external.rel='noopener noreferrer';external.textContent=externalLabel;
  dialog.append(bar,external);document.body.append(dialog);
  let frame;
  button.addEventListener('click',()=>{
    if(dialog.open)return;
    dialog.showModal();
    frame=document.createElement('iframe');
    frame.className='igf-edge-frame';frame.title=playLabel;
    frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';frame.allowFullscreen=true;
    frame.referrerPolicy='strict-origin-when-cross-origin';
    frame.src='https://www.youtube-nocookie.com/embed/sTD89PXm6LU?autoplay=1&playsinline=1&hl='+lang;
    external.before(frame);
  });
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close()});
  dialog.addEventListener('close',()=>{frame?.remove();frame=null;if(!intro.hidden)button.focus({preventScroll:true})});
  window.addEventListener('hashchange',()=>{if(dialog.open)dialog.close()});
})();
