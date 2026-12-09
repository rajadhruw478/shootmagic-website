const config = window.SHOOTMAGIC_CONFIG || {};
document.querySelectorAll('.wa-link').forEach(link => {
 if (config.whatsappNumber) {
 link.href='https://wa.me/'+config.whatsappNumber+'?text='+encodeURIComponent(link.dataset.message||'Hi, I am interested in Shootmagic software.');link.target='_blank';link.rel='noopener noreferrer';
 } else {link.href='contact.html';link.removeAttribute('target');}
});
const year=document.getElementById('year');if(year)year.textContent=new Date().getFullYear();
const toggle=document.querySelector('.theme-toggle');
function setTheme(theme){document.documentElement.dataset.theme=theme;document.body.dataset.theme=theme;if(toggle){toggle.querySelector('span').textContent=theme==='dark'?'Light':'Dark';toggle.querySelector('i').className=theme==='dark'?'bi bi-sun':'bi bi-moon';toggle.setAttribute('aria-label','Switch to '+(theme==='dark'?'light':'dark')+' theme');toggle.setAttribute('aria-pressed',String(theme==='light'));}try{localStorage.setItem('shootmagic-theme',theme)}catch(e){}}
setTheme(document.documentElement.dataset.theme||'dark');toggle?.addEventListener('click',()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark'));
const mobileToggle=document.querySelector('.mobile-nav-toggle');mobileToggle?.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();mobileToggle.click();}});
document.querySelectorAll('.navmenu .toggle-dropdown[role="button"]').forEach(toggle=>toggle.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();toggle.click();}}));

// Progressive scroll reveal: content stays visible when JavaScript is unavailable.
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('in-view');observer.unobserve(entry.target);}}),{threshold:0.08});
 document.querySelectorAll('.feature-card,.plan-card,.product-card,.step,.info-box,.section-heading,.album-showcase').forEach((el,i)=>{el.classList.add('reveal');el.style.transitionDelay=(i%3)*70+'ms';observer.observe(el);});
}

// Price page inner software tab switcher (Album Maxx default / MotionBook).
const priceTabs=[...document.querySelectorAll('[data-price-tab]')];
if(priceTabs.length){
 const pricePanels=priceTabs.map(tab=>document.getElementById(tab.getAttribute('aria-controls')));
 function selectPriceTab(index){
  priceTabs.forEach((tab,tabIndex)=>{
   const selected=tabIndex===index;
   tab.setAttribute('aria-selected',String(selected));
   tab.tabIndex=selected?0:-1;
   if(pricePanels[tabIndex]){
    pricePanels[tabIndex].hidden=!selected;
    if(selected){
     pricePanels[tabIndex].querySelectorAll('.row>div').forEach(col=>{
      col.style.animation='none';
      void col.offsetWidth;
      col.style.animation='';
     });
    }
   }
  });
 }
 priceTabs.forEach((tab,index)=>{
  tab.addEventListener('click',()=>selectPriceTab(index));
  tab.addEventListener('keydown',event=>{
   let next=index;
   if(event.key==='ArrowRight')next=(index+1)%priceTabs.length;
   else if(event.key==='ArrowLeft')next=(index-1+priceTabs.length)%priceTabs.length;
   else if(event.key==='Home')next=0;
   else if(event.key==='End')next=priceTabs.length-1;
   else return;
   event.preventDefault();
   selectPriceTab(next);
   priceTabs[next].focus();
  });
 });
 if(location.hash==='#motionbook')selectPriceTab(1);
}

// Contact page FAQ submenu tab switcher (Contact & Enquiry / FAQ).
const contactTabs=[...document.querySelectorAll('[data-contact-tab]')];
if(contactTabs.length){
 const contactPanels=contactTabs.map(tab=>document.getElementById(tab.getAttribute('aria-controls')));
 function selectContactTab(index){
  contactTabs.forEach((tab,tabIndex)=>{
   const selected=tabIndex===index;
   tab.setAttribute('aria-selected',String(selected));
   tab.tabIndex=selected?0:-1;
   if(contactPanels[tabIndex])contactPanels[tabIndex].hidden=!selected;
  });
 }
 contactTabs.forEach((tab,index)=>{
  tab.addEventListener('click',()=>selectContactTab(index));
  tab.addEventListener('keydown',event=>{
   let next=index;
   if(event.key==='ArrowRight')next=(index+1)%contactTabs.length;
   else if(event.key==='ArrowLeft')next=(index-1+contactTabs.length)%contactTabs.length;
   else if(event.key==='Home')next=0;
   else if(event.key==='End')next=contactTabs.length-1;
   else return;
   event.preventDefault();
   selectContactTab(next);
   contactTabs[next].focus();
  });
 });
 document.querySelectorAll('[data-contact-jump="enquiry"]').forEach(btn=>btn.addEventListener('click',()=>{
  selectContactTab(0);
  contactTabs[0]?.focus();
 }));
 function syncContactHash(){
  if(location.hash==='#faq')selectContactTab(1);
 }
 syncContactHash();
 window.addEventListener('hashchange',syncContactHash);
}

// Legal Center 3-tab switcher (Privacy Policy / Terms & Conditions / License & Refund Policy).
const legalSwitch=document.querySelector('.legal-tabs-switch');
const legalTabs=[...document.querySelectorAll('[data-legal-tab]')];
if(legalSwitch&&legalTabs.length){
 const legalPanels=legalTabs.map(tab=>document.getElementById(tab.getAttribute('aria-controls')));
 const introEyebrow=document.querySelector('.legal-page .page-intro .eyebrow');
 const introTitle=document.querySelector('.legal-page .page-intro h1');
 const introCopy=document.querySelector('.legal-page .page-intro p');
 const legalMeta={
  privacy:{eyebrow:'YOUR PRIVACY MATTERS',title:'Privacy Policy',copy:'How Shootmagic collects, processes and protects data across our website, Album Maxx 2027 and MotionBook.',docTitle:'Privacy Policy | Shootmagic'},
  terms:{eyebrow:'SOFTWARE & CLOUD AGREEMENT',title:'Terms & Conditions',copy:'Usage terms, studio licensing rules and platform responsibilities for Shootmagic Album Maxx 2027 and MotionBook.',docTitle:'Terms & Conditions | Shootmagic'},
  refund:{eyebrow:'LICENSING & BILLING',title:'License & Refund Policy',copy:'Device activation rules, PC transfer support, digital delivery and refund eligibility for Shootmagic software.',docTitle:'License & Refund Policy | Shootmagic'}
 };
 function selectLegalTab(index,updateQuery){
  const activeTab=legalTabs[index];
  if(!activeTab)return;
  const key=activeTab.dataset.legalTab||'privacy';
  legalTabs.forEach((tab,tabIndex)=>{
   const selected=tabIndex===index;
   tab.setAttribute('aria-selected',String(selected));
   tab.tabIndex=selected?0:-1;
   if(legalPanels[tabIndex])legalPanels[tabIndex].hidden=!selected;
  });
  const meta=legalMeta[key];
  if(meta){
   if(introEyebrow)introEyebrow.textContent=meta.eyebrow;
   if(introTitle)introTitle.textContent=meta.title;
   if(introCopy)introCopy.textContent=meta.copy;
   document.title=meta.docTitle;
  }
  if(updateQuery){
   try{
    const nextUrl=new URL(location.href);
    nextUrl.searchParams.set('tab',key);
    history.replaceState(null,'',nextUrl.pathname+nextUrl.search);
   }catch(e){}
  }
 }
 legalTabs.forEach((tab,index)=>{
  tab.addEventListener('click',()=>selectLegalTab(index,true));
  tab.addEventListener('keydown',event=>{
   let next=index;
   if(event.key==='ArrowRight')next=(index+1)%legalTabs.length;
   else if(event.key==='ArrowLeft')next=(index-1+legalTabs.length)%legalTabs.length;
   else if(event.key==='Home')next=0;
   else if(event.key==='End')next=legalTabs.length-1;
   else return;
   event.preventDefault();
   selectLegalTab(next,true);
   legalTabs[next].focus();
  });
 });
 function syncLegalFromUrl(){
  const params=new URLSearchParams(location.search);
  const hashKey=(location.hash||'').replace('#','').toLowerCase();
  const wanted=(params.get('tab')||hashKey||legalSwitch.dataset.defaultTab||'privacy').toLowerCase();
  const foundIndex=legalTabs.findIndex(tab=>tab.dataset.legalTab===wanted);
  selectLegalTab(foundIndex>=0?foundIndex:0,false);
 }
 syncLegalFromUrl();
 window.addEventListener('hashchange',syncLegalFromUrl);
}

// Site-wide Christmas festive atmosphere: snow, header lights, pointer trail & click burst.
(() => {
 const root = document.documentElement;
 root.classList.add('xmas-theme-active');
 const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
 const header = document.getElementById('header');
 if (header && !header.querySelector('.xmas-header-lights')) {
  const lights = document.createElement('div');
  lights.className = 'xmas-header-lights';
  lights.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 18; i++) {
   const bulb = document.createElement('span');
   bulb.className = 'xmas-bulb xmas-bulb-' + (i % 4);
   bulb.style.animationDelay = ((i * 0.27) % 2.4).toFixed(2) + 's';
   lights.appendChild(bulb);
  }
  header.appendChild(lights);
 }
 if (reduced) return;

 if (!document.querySelector('.xmas-site-snow')) {
  const snow = document.createElement('div');
  snow.className = 'xmas-site-snow';
  snow.setAttribute('aria-hidden', 'true');
  snow.innerHTML = '<span class="xmas-snow-a"></span><span class="xmas-snow-b"></span>';
  document.body.appendChild(snow);
 }

 if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;

 const layer = document.createElement('div');
 layer.className = 'xmas-fx-layer';
 layer.setAttribute('aria-hidden', 'true');
 const halo = document.createElement('span');
 halo.className = 'xmas-cursor-halo';
 layer.appendChild(halo);
 document.body.appendChild(layer);

 const glyphs = ['❄', '✦', '❅', '★', '•'];
 const colors = ['#ffd43b', '#ff595e', '#ffffff', '#52d681', '#ffe38f'];
 let targetX = -100, targetY = -100, curX = -100, curY = -100, visible = false, lastTrail = 0, activeCount = 0;

 function spawnParticle(x, y, dx, dy, size, glyph, color, life) {
  if (activeCount > 44) return;
  activeCount++;
  const p = document.createElement('span');
  p.className = 'xmas-particle';
  p.textContent = glyph;
  p.style.left = x + 'px';
  p.style.top = y + 'px';
  p.style.color = color;
  p.style.fontSize = size + 'px';
  p.style.setProperty('--dx', dx.toFixed(1) + 'px');
  p.style.setProperty('--dy', dy.toFixed(1) + 'px');
  p.style.setProperty('--rot', ((Math.random() - 0.5) * 200).toFixed(0) + 'deg');
  p.style.animationDuration = life + 'ms';
  layer.appendChild(p);
  setTimeout(() => { p.remove(); activeCount = Math.max(0, activeCount - 1); }, life + 40);
 }

 function tick() {
  if (visible) {
   curX += (targetX - curX) * 0.28;
   curY += (targetY - curY) * 0.28;
   halo.style.transform = `translate3d(${curX}px, ${curY}px, 0) translate(-50%, -50%)`;
  }
  requestAnimationFrame(tick);
 }
 requestAnimationFrame(tick);

 document.addEventListener('pointermove', e => {
  if (e.pointerType && e.pointerType !== 'mouse') return;
  targetX = e.clientX;
  targetY = e.clientY;
  if (!visible) { visible = true; curX = targetX; curY = targetY; halo.classList.add('is-visible'); }
  const isInteractive = Boolean(e.target.closest('a,button,summary,[role="button"],input,select,textarea'));
  halo.classList.toggle('is-hover', isInteractive);
  const now = performance.now();
  if (now - lastTrail > 48) {
   lastTrail = now;
   const g = glyphs[Math.floor(Math.random() * 3)];
   const c = colors[Math.floor(Math.random() * colors.length)];
   spawnParticle(e.clientX, e.clientY, (Math.random() - 0.5) * 26, 16 + Math.random() * 24, 9 + Math.random() * 6, g, c, 650);
  }
 }, { passive: true });

 document.addEventListener('pointerleave', () => {
  visible = false;
  halo.classList.remove('is-visible');
 });

 document.addEventListener('pointerdown', e => {
  if (e.pointerType && e.pointerType !== 'mouse') return;
  halo.classList.add('is-clicking');
  setTimeout(() => halo.classList.remove('is-clicking'), 240);
  const ring = document.createElement('span');
  ring.className = 'xmas-click-ring';
  ring.style.left = e.clientX + 'px';
  ring.style.top = e.clientY + 'px';
  layer.appendChild(ring);
  setTimeout(() => ring.remove(), 520);
  const count = 9;
  for (let i = 0; i < count; i++) {
   const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
   const dist = 24 + Math.random() * 34;
   spawnParticle(
    e.clientX,
    e.clientY,
    Math.cos(angle) * dist,
    Math.sin(angle) * dist,
    10 + Math.random() * 7,
    glyphs[i % glyphs.length],
    colors[i % colors.length],
    680
   );
  }
 }, { passive: true });
})();
