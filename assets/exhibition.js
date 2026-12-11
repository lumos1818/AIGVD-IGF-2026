(() => {
  'use strict';
  const data = window.AIGVD_EXHIBITION;
  const requested = new URLSearchParams(location.search).get('lang');
  const lang = ['en','zh','fr','es','ru','ar'].includes(requested) ? requested : (location.pathname.endsWith('/zh.html') ? 'zh' : 'en');
  const t = value => value?.[lang] ?? value?.en ?? '';
  const ui = key => t(data.ui[key]);
  const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const icons = {
    globe: '<circle cx="24" cy="24" r="17"/><ellipse cx="24" cy="24" rx="8" ry="17"/><path d="M7 24h34M11 14h26M11 34h26"/>',
    orbit: '<circle cx="24" cy="24" r="5"/><ellipse cx="24" cy="24" rx="20" ry="9" transform="rotate(-35 24 24)"/><ellipse cx="24" cy="24" rx="20" ry="9" transform="rotate(35 24 24)"/><path d="M24 3v5m0 32v5"/>',
    press: '<path d="M11 7h26v34H11zM17 13h14v7H17zM17 26h14M17 31h14M17 36h9"/>'
  };
  const medal = item => `<div class="medallion ${item.tone==='silver'?'silver':''}" aria-hidden="true"><svg viewBox="0 0 48 48">${icons[item.icon]}</svg></div>`;
  const crumb = (back, text, label) => `<div class="crumb"><a href="#${back}">${esc(text)}</a><strong>${esc(label)}</strong></div>`;
  const curated = element => { element.dataset.curated=''; element.lang=lang; if(lang==='ar')element.classList.add('curated-rtl'); };
  const navTeam=document.querySelector('.nav a[href="#team"]');
  if(navTeam){curated(navTeam);navTeam.textContent=ui('teamNav');}
  for(const link of document.querySelectorAll('#institute .source-grid a[href="#team"]')){
    const heading=link.closest('.source-grid').previousElementSibling?.previousElementSibling;
    if(heading?.tagName==='H2'){curated(heading);heading.textContent=ui('teamNav');}
    curated(link);link.innerHTML='<b>'+esc(ui('teamNav'))+' →</b><span>'+esc(ui('fullBio'))+'</span>';
  }
  const otherTitle=document.querySelector('#other-teams h1');
  if(otherTitle){curated(otherTitle);otherTitle.textContent=ui('otherTeams');}
  const team = document.getElementById('team');
  curated(team);
  team.innerHTML = `<div class="wrap">${crumb('institute',ui('backInstitute'),'AIGVD')}<div class="hall-head people-intro"><h1 tabindex="-1">${esc(ui('team'))}</h1></div><div class="people-grid">${data.people.map(p => `<a class="person-card" href="#profile/${p.id}" aria-label="${esc(t(p.name)+' · '+ui('fullBio'))}"><div class="person-image"><img src="${p.photo}" alt="${esc(t(p.name))}" loading="lazy" decoding="async" width="480" height="600"></div><h2>${esc(t(p.name))}<span aria-hidden="true">↗</span></h2><p class="person-role">${esc(t(p.role))}</p></a>`).join('')}</div><div class="hall-foot"><a class="textlink" href="#hub">${esc(ui('backMap'))}</a><a class="textlink other-teams-link" href="#other-teams">${esc(ui('otherTeams'))} →</a><a class="textlink" href="#institute">${esc(ui('backInstitute'))}</a></div></div>`;
  const gallery = document.createElement('div');
  gallery.className='recognition-gallery';
  gallery.id='recognitionGallery';
  curated(gallery);
  gallery.innerHTML=`<div class="recognition-header"><h2>${esc(ui('recognition'))}</h2></div><div class="recognition-grid">${data.recognition.map(item => `<a class="recognition-card" href="#recognition/${item.id}">${medal(item)}<div><div class="recognition-type">${esc(ui(item.kind))}</div><h3>${esc(t(item.title))}</h3><p>${esc(t(item.short))}</p><div class="recognition-link"><span>${esc(ui('explore'))}</span><span aria-hidden="true">↗</span></div></div></a>`).join('')}</div>`;
  const institute=document.querySelector('#institute > .wrap');
  institute.insertBefore(gallery,institute.querySelector('.hall-foot'));
  function missing(section, back, text) {
    section.innerHTML=`<div class="wrap">${crumb(back,text,'AIGVD')}<div class="detail-empty"><h1 tabindex="-1">${esc(ui('missing'))}</h1></div></div>`;
    return ui('missing');
  }
  window.renderExhibitDetail = function(route) {
    if(route==='collaboration')return t(data.network.title);
    if(!['profile','recognition','collaborator'].includes(route))return;
    const section=document.getElementById(route);
    curated(section);
    const key=location.hash.slice(1).split('/')[1];
    let title;
    if(route==='collaborator') {
      const person=data.collaborators[key];
      if(!person)title=missing(section,'collaboration',ui('backNetwork'));
      else {
        title=t(person.name);
        section.innerHTML=`<div class="wrap">${crumb('collaboration',ui('backNetwork'),ui('collaborator'))}<article class="profile-layout collaborator-layout ${person.photo?'':'text-only'}">${person.photo?`<figure class="profile-photo"><img src="${person.photo}" alt="${esc(t(person.name))}" decoding="async"></figure>`:''}<div class="profile-copy"><div class="eyebrow">${esc(ui('collaborator'))}</div><h1 tabindex="-1">${esc(t(person.name))}</h1><p class="person-role">${esc(t(person.role))}</p><div class="profile-bio">${t(person.bio).map(p=>`<p>${esc(p)}</p>`).join('')}</div><a class="textlink personal-homepage" href="${esc(person.url)}" target="_blank" rel="noopener noreferrer">${esc(ui('homepage'))}</a><div class="profile-actions"><a href="#collaboration" class="textlink collaborator-back">${esc(ui('backNetwork'))}</a></div></div></article></div>`;
      }
    } else if(route==='profile') {
      const index=data.people.findIndex(p=>p.id===key), person=data.people[index];
      if(!person)title=missing(section,'team',ui('backTeam'));
      else {
        const next=data.people[(index+1)%data.people.length];
        title=t(person.name);
        section.innerHTML=`<div class="wrap">${crumb('team',ui('backTeam'),ui('profile'))}<article class="profile-layout"><figure class="profile-photo"><img src="${person.photo}" alt="${esc(t(person.name))}" decoding="async"></figure><div class="profile-copy"><div class="eyebrow">AIGVD</div><h1 tabindex="-1">${esc(t(person.name))}</h1><p class="person-role">${esc(t(person.role))}</p><p class="person-degree">${esc(t(person.degree))}</p><div class="profile-bio">${t(person.bio).map(p=>`<p>${esc(p)}</p>`).join('')}</div><div class="profile-actions"><a class="textlink" href="#team">${esc(ui('backTeam'))}</a><a class="textlink" href="#profile/${next.id}">${esc(ui('next'))}</a></div></div></article></div>`;
      }
    } else {
      const item=data.recognition.find(r=>r.id===key);
      if(!item)title=missing(section,'institute',ui('backInstitute'));
      else {
        title=t(item.title);
        section.innerHTML=`<div class="wrap">${crumb('institute',ui('backInstitute'),ui('recognition'))}<article class="recognition-layout"><div class="recognition-copy">${medal(item)}<div class="eyebrow">${esc(ui(item.kind))}</div><h1 tabindex="-1">${esc(t(item.title))}</h1><p>${esc(t(item.body))}</p>${item.locator?`<aside class="source-locator"><h2>${esc(ui('locator'))}</h2><p>${esc(t(item.locator))}</p></aside>`:''}<p class="source-title" lang="${item.kind==='press'?'zh':'en'}">${esc(item.sourceTitle)}</p><a class="btn" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">${esc(ui('source'))}</a>${item.platformUrl?` <a class="textlink" href="${esc(item.platformUrl)}" target="_blank" rel="noopener noreferrer">${esc(ui('platform'))}</a>`:''}<div class="profile-actions"><a class="textlink" href="#institute">${esc(ui('backInstitute'))}</a></div></div><figure class="recognition-evidence"><a href="../assets/recognition/${item.image}" target="_blank" rel="noopener noreferrer" aria-label="${esc(ui('capture'))}"><img src="../assets/recognition/${item.image}" alt="${esc(item.sourceTitle)}" decoding="async"></a><figcaption>${esc(ui('capture'))}</figcaption></figure></article></div>`;
      }
    }
    return title;
  };
  // Display only the emblem area of the original university artwork.
  // Each square viewport has the same size; source proportions stay intact.
  const crestFrames={tsinghua:[1400,468,76,438],fudan:[487,45,10,180],hku:[500,110,17,80],cuhksz:[697,0,-13,126],szu:[900,278,113,300]};
  const crest=s=>{const f=crestFrames[s.id];const style=f?`width:${f[0]/f[3]*100}%;left:${-f[1]/f[3]*100}%;top:${-f[2]/f[3]*100}%;`:'';return `<span class="university-crest"><img src="../assets/universities/${esc(s.logo)}" alt="${esc(t(s.name))}" loading="lazy" style="${style}"></span>`;};
  const faculty = value => {
    let label=esc(value);
    if(lang!=='zh'){
      for(const [name,romanized] of [['仝牧','Mu Tong'],['刘欣然','Xinran Liu']]){
        label=label.replaceAll(name,romanized);
      }
    }
    for(const [name,key] of [['王滔滔','wang-taotao'],['顾超','gu-chao']]){
      const person=data.collaborators[key];
      label=label.replace(name,`<a class="faculty-detail" href="#collaborator/${key}">${esc(t(person.name))} <span aria-hidden="true">↗</span></a>`);
    }
    return label;
  };
  document.addEventListener('click',e=>{if(e.target.closest('.faculty-detail')){try{sessionStorage.setItem('igf-network-scroll',String(scrollY));}catch(_){}}});
  addEventListener('hashchange',()=>{if(location.hash==='#collaboration'){let y=0;try{y=Number(sessionStorage.getItem('igf-network-scroll'))||0;}catch(_){}requestAnimationFrame(()=>scrollTo({top:y,behavior:'instant'}));}});
  const network=data.network;
  if(network){
    window.aigvdNetworkLabel=t(network.title);
    window.aigvdNetworkIntro=t(network.intro);
    const section=document.getElementById('collaboration');
    curated(section);
    section.innerHTML=`<div class="wrap">${crumb('hub',ui('backMap'),'AIGVD')}<div class="hall-head"><h1 tabindex="-1">${esc(t(network.title))}</h1><p>${esc(t(network.intro))}</p></div><h2 class="network-section-title">${esc(t(network.schoolsTitle))}</h2><div class="university-grid">${network.schools.map(s=>`<article class="university-card"><a class="university-mark" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${crest(s)}</a><h3>${esc(t(s.name))}</h3><p>${faculty(s.faculty)}</p></article>`).join('')}</div><h2 class="network-section-title projects-title">${esc(t(network.projectsTitle))}</h2><div class="collaboration-projects">${network.projects.map(p=>{const school=network.schools.find(s=>s.id===p.school);return `<article><div class="project-partner">${esc(t(school.name))} · ${faculty(p.faculty)}</div><h3>${esc(t(p.title))}</h3><p>${esc(t(p.body))}</p>${p.href?`<a class="textlink" href="${esc(p.href)}">${esc(t(network.explore))}</a>`:''}</article>`;}).join('')}</div><div class="hall-foot"><a class="textlink" href="#hub">${esc(ui('backMap'))}</a><a class="textlink" href="#team">${esc(ui('team'))} →</a></div></div>`;
    for(const link of document.querySelectorAll('#hub a[data-dest="collaboration"]')){
      curated(link);
      const label=link.querySelector('b');if(label)label.textContent=t(network.title);
      const small=link.querySelector('small');if(small)small.textContent=t(network.schoolsTitle);
      const tag=link.querySelector('.tag');if(tag)tag.textContent='M2 · '+t(network.title);
    }
  }
  const route=location.hash.slice(1).split('/')[0];
  const title=window.renderExhibitDetail(route);
  if(title)document.title=title+' · AIGVD';
  if(['team','profile','recognition'].includes(route))document.querySelector('#'+route+' h1')?.focus({preventScroll:true});
})();
