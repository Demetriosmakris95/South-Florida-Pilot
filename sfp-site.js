const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('.navlinks');
if(menu&&nav){menu.addEventListener('click',()=>{let open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',open);menu.textContent=open?'Close':'Menu'});nav.addEventListener('click',e=>{if(!e.target.closest('a'))return;nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.textContent='Menu'});}
const filters=[...document.querySelectorAll('.filter[data-filter]')];filters.forEach(button=>button.addEventListener('click',()=>{filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));document.querySelectorAll('[data-aircraft]').forEach(card=>card.hidden=button.dataset.filter!=='all'&&card.dataset.aircraft!==button.dataset.filter);let count=[...document.querySelectorAll('[data-aircraft]')].filter(c=>!c.hidden).length;document.querySelector('#fleet-count').textContent=count+' aircraft'}));
const sel=document.querySelector('#calc-aircraft'),hrs=document.querySelector('#calc-hours'),total=document.querySelector('#calc-total');if(sel&&hrs&&total){function update(){let h=Number(hrs.value);total.textContent=Number.isFinite(h)&&h>=1&&h<=500?new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(h*Number(sel.value)):'Enter 1–500 hours'}sel.addEventListener('change',update);hrs.addEventListener('input',update);update()}
const form=document.querySelector('#inquiry');if(form){form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;const data=new FormData(form);const subject='South Florida Pilot inquiry: '+data.get('service');const body='Name: '+data.get('name')+'\nEmail: '+data.get('email')+'\nService: '+data.get('service')+'\n\n'+data.get('message');location.href='mailto:info@southfloridapilot.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);document.querySelector('#contact-status').textContent='Your email draft has been prepared. Review and send it in your email app.'});let choice=new URLSearchParams(location.search).get('service');if(choice&&[...form.service.options].some(o=>o.value===choice))form.service.value=choice;}

const resourceSearch=document.querySelector('#resource-search'),resourceFilters=[...document.querySelectorAll('.resource-filter')];if(resourceSearch&&resourceFilters.length){let category='all';const cards=[...document.querySelectorAll('[data-resource]')];const updateResources=()=>{let term=resourceSearch.value.trim().toLowerCase();let n=0;cards.forEach(c=>{c.hidden=!(category==='all'||c.dataset.resource===category)||!term.split(/\s+/).every(word=>(c.textContent+' '+(c.dataset.search||'')).toLowerCase().includes(word));if(!c.hidden)n++});document.querySelector('#resource-count').textContent=n+' '+(n===1?'guide':'guides');document.querySelector('#resource-empty').hidden=n!==0;};resourceSearch.addEventListener('input',updateResources);resourceFilters.forEach(b=>b.addEventListener('click',()=>{category=b.dataset.category;resourceFilters.forEach(q=>q.setAttribute('aria-pressed',String(q===b)));updateResources()}));}

const dropdowns=[...document.querySelectorAll('.nav-dropdown')]; dropdowns.forEach(d=>d.addEventListener('toggle',()=>{if(d.open)dropdowns.filter(x=>x!==d).forEach(x=>x.open=false)})); document.addEventListener('click',e=>{if(!e.target.closest('.nav-dropdown'))dropdowns.forEach(d=>d.open=false)}); document.addEventListener('keydown',e=>{if(e.key==='Escape'){const d=dropdowns.find(x=>x.open);if(d){d.open=false;d.querySelector('summary').focus();}}});

// Optional first-party website analytics. No Google tag loads before consent.
(()=>{
  const measurementId='G-0JYTV501J0', consentKey='sfp_analytics_consent_v1';
  let choice=null, started=false;
  const gpc=navigator.globalPrivacyControl===true;
  try { choice=localStorage.getItem(consentKey); } catch (_) {}
  if(gpc) choice='denied';
  function clearAnalyticsCookies(){
    for(const entry of document.cookie.split(';')){
      const name=entry.trim().split('=')[0];
      if(!/^(_ga(?:_|$)|_gid$|_gat(?:_|$))/.test(name)) continue;
      document.cookie=name+'=; Max-Age=0; path=/; SameSite=Lax';
      document.cookie=name+'=; Max-Age=0; path=/; domain=.southfloridapilot.com; SameSite=Lax';
    }
  }
  function start(){
    if(started||choice!=='granted'||gpc) return;
    started=true;
    window['ga-disable-'+measurementId]=false;
    window.dataLayer=window.dataLayer||[];
    window.gtag=function(){window.dataLayer.push(arguments)};
    window.gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.gtag('js',new Date());
    // Strip query strings and fragments; never send contact form content.
    let referrer='';
    try { if(document.referrer) referrer=new URL(document.referrer).origin; } catch (_) {}
    window.gtag('config',measurementId,{
      allow_google_signals:false,allow_ad_personalization_signals:false,
      page_location:location.origin+location.pathname,page_referrer:referrer,
      send_page_view:true,cookie_expires:7776000,cookie_update:false
    });
    const script=document.createElement('script');
    script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+measurementId;
    document.head.append(script);
  }
  function record(kind,channel){
    if(!started||choice!=='granted'||gpc||typeof window.gtag!=='function')return;
    window.gtag('event',kind,{contact_channel:channel,source_page:location.pathname,transport_type:'beacon'});
  }
  document.addEventListener('click',event=>{
    const link=event.target.closest?.('a[href]');if(!link)return;
    const href=link.getAttribute('href')||'';
    if(href.startsWith('tel:'))record('contact_intent','phone');
    else if(href.startsWith('sms:'))record('contact_intent','sms');
    else if(href.startsWith('mailto:')&&!href.includes('subject=Career'))record('contact_intent','email');
    else if(href.startsWith('https://cal.com/'))record('contact_intent','appointment');
  },true);
  document.addEventListener('submit',event=>{
    if(event.target.id==='inquiry'&&event.target.checkValidity()) record('inquiry_draft_opened','email_draft');
  },true);
  function save(next){
    if(gpc)next='denied';
    const wasStarted=started;
    choice=next;
    try{localStorage.setItem(consentKey,next)}catch(_){}
    dismiss();
    if(next==='granted')start();
    else {
      window['ga-disable-'+measurementId]=true;
      if(wasStarted&&window.gtag)window.gtag('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
      clearAnalyticsCookies();
      if(wasStarted)location.reload();
    }
  }
  const footer=document.querySelector('.footbottom');
  if(footer){
    const links=document.createElement('span');links.className='sfp-privacy-links';
    const policy=document.createElement('a');policy.href='privacy.html';policy.textContent='Privacy & analytics';
    const settings=document.createElement('button');settings.type='button';settings.textContent='Cookie settings';
    settings.addEventListener('click',()=>show());
    links.append(policy,document.createTextNode(' · '),settings);footer.append(links);
  }
  function dismiss(){document.getElementById('sfp-analytics-consent')?.remove()}
  function show(){
    dismiss();
    const banner=document.createElement('aside');banner.id='sfp-analytics-consent';
    banner.setAttribute('aria-label','Optional analytics settings');
    const copy=document.createElement('div');
    const heading=document.createElement('strong');heading.textContent='Help us improve your experience';
    const paragraph=document.createElement('p');paragraph.textContent=gpc?'Your browser requests privacy protection. Optional analytics are off.':'We use optional Google Analytics cookies to understand website traffic. We do not use them for personalized ads. You can decline without affecting access to the site.';
    const policy=document.createElement('a');policy.href='privacy.html';policy.textContent='Privacy details';
    copy.append(heading,paragraph,policy);
    const actions=document.createElement('div');actions.className='sfp-consent-actions';
    const decline=document.createElement('button');decline.type='button';decline.textContent=gpc?'Close':'Decline';decline.addEventListener('click',()=>save('denied'));actions.append(decline);
    if(!gpc){const accept=document.createElement('button');accept.type='button';accept.textContent='Allow analytics';accept.addEventListener('click',()=>save('granted'));actions.append(accept)}
    banner.append(copy,actions);document.body.append(banner);
  }
  if(choice==='granted')start();
  else if(choice!=='denied')show();
  else {window['ga-disable-'+measurementId]=true;clearAnalyticsCookies()}
})();
