// Общий скрипт страниц канваса: разделы и подсветка в боковой колонке, режим «по шагам», просмотр картинок, фильтр.
const LOCAL=location.protocol==='file:',TARGET=LOCAL?'*':location.origin;
const sectionsEls=[...document.querySelectorAll('[data-section]')];
const stages=[...document.querySelectorAll('.stage')];
const bar=document.querySelector('#focus-bar');
let focused=false,current=0;

if(bar){
  const counter=bar.querySelector('#focus-counter'),previous=bar.querySelector('#focus-prev'),next=bar.querySelector('#focus-next');
  const dots=bar.querySelector('.focus-dots');
  dots.append(...stages.map(()=>document.createElement('i')));
  window.showStage=(index,dir)=>{
    const old=current;current=Math.max(0,Math.min(stages.length-1,index));
    const from=dir||(current>=old?'from-right':'from-left');
    stages.forEach((stage,i)=>{stage.classList.remove('is-active','from-right','from-left');if(i===current){void stage.offsetWidth;stage.classList.add('is-active',from);}});
    counter.textContent=`${String(current+1).padStart(2,'0')} / ${String(stages.length).padStart(2,'0')}`;
    [...dots.children].forEach((d,i)=>d.classList.toggle('on',i===current));
    previous.disabled=current===0;next.disabled=current===stages.length-1;
    if(focused){history.replaceState(null,'',`#${stages[current].id}`);window.scrollTo({top:0,behavior:'instant'});tell(stages[current].id);}
  };
  window.enterFocus=(index=0)=>{focused=true;document.body.classList.add('focus-mode');bar.hidden=false;showStage(index,'from-right');next.focus({preventScroll:true});};
  const leave=()=>{focused=false;document.body.classList.remove('focus-mode');bar.hidden=true;stages.forEach(s=>s.classList.remove('is-active','from-right','from-left'));stages[current].scrollIntoView({block:'start',behavior:'instant'});};
  document.querySelector('#focus-start').addEventListener('click',()=>enterFocus(0));
  bar.querySelector('#focus-exit').addEventListener('click',leave);
  previous.addEventListener('click',()=>showStage(current-1));
  next.addEventListener('click',()=>showStage(current+1));
  document.addEventListener('keydown',e=>{
    if(!focused||lightbox||e.altKey||e.ctrlKey||e.metaKey||['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName))return;
    if(e.key==='Escape'){e.preventDefault();leave();}
    if((e.key==='ArrowRight'||e.key==='PageDown')&&current<stages.length-1){e.preventDefault();showStage(current+1);}
    if((e.key==='ArrowLeft'||e.key==='PageUp')&&current>0){e.preventDefault();showStage(current-1);}
  });
}
// Какой раздел сейчас на экране — сообщаем оболочке, чтобы она подсветила его слева.
// Считаем по положению разделов при прокрутке: так подсветка верна и с диска, и с сервера.
let lastTold='',hold='';
function tell(id){if(!id||id===lastTold)return;lastTold=id;if(parent!==window)parent.postMessage({type:'active-section',id},TARGET);}
window.addEventListener('message',event=>{
  if((!LOCAL&&event.origin!==location.origin)||event.source!==parent||event.data?.type!=='canvas-section')return;
  const id=event.data.id;
  if(!id){if(!focused)window.scrollTo({top:0,behavior:'instant'});return;}
  const index=stages.findIndex(s=>s.id===id);
  if(focused&&index>=0){showStage(index);return;}
  hold=id;lastTold=id;
  document.getElementById(id)?.scrollIntoView({block:'start'});
});
['wheel','touchstart','keydown','mousedown'].forEach(type=>addEventListener(type,()=>{hold='';},{passive:true}));
let ticking=false;
function spy(){
  ticking=false;
  if(focused||hold||!sectionsEls.length)return;
  const line=innerHeight*.3;let currentSection=sectionsEls[0];
  for(const section of sectionsEls){if(section.getBoundingClientRect().top<=line)currentSection=section;else break;}
  if(innerHeight+scrollY>=document.documentElement.scrollHeight-2){const last=sectionsEls[sectionsEls.length-1];if(last.getBoundingClientRect().top<innerHeight*.75)currentSection=last;}
  tell(currentSection.id);
}
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(spy);}},{passive:true});

// просмотр картинок во весь экран
let lightbox=null;
const arrowL='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>';
const arrowR='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>';
function openLightbox(button){
  const scope=button.closest('[data-gallery]')||document;
  const list=[...scope.querySelectorAll('button.zoom')].filter(b=>!b.closest('.is-out'));
  let i=list.indexOf(button);
  const box=document.createElement('div');box.className='lightbox';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');
  box.innerHTML=`<figure><img alt=""></figure><div class="lb-bar"><div class="lb-cap"></div><span class="lb-count"></span><button type="button" class="lb-prev" aria-label="Предыдущая">${arrowL}</button><button type="button" class="lb-next" aria-label="Следующая">${arrowR}</button><button type="button" class="lb-close">Закрыть</button></div>`;
  const img=box.querySelector('img'),cap=box.querySelector('.lb-cap'),count=box.querySelector('.lb-count');
  const render=()=>{const b=list[i];img.style.animation='none';void img.offsetWidth;img.style.animation='';img.src=b.dataset.full;img.alt=b.dataset.cap||'';cap.innerHTML='';const t=document.createElement('span');t.textContent=b.dataset.cap||'';cap.append(t);if(b.dataset.sub){const s=document.createElement('small');s.textContent=b.dataset.sub;cap.append(s);}count.textContent=`${i+1} / ${list.length}`;box.querySelector('.lb-prev').disabled=i===0;box.querySelector('.lb-next').disabled=i===list.length-1;};
  const close=()=>{box.remove();lightbox=null;button.focus({preventScroll:true});};
  box.querySelector('.lb-prev').onclick=()=>{if(i>0){i--;render();}};
  box.querySelector('.lb-next').onclick=()=>{if(i<list.length-1){i++;render();}};
  box.querySelector('.lb-close').onclick=close;
  box.addEventListener('click',e=>{if(e.target===box||e.target.tagName==='FIGURE')close();});
  lightbox={close,prev:()=>box.querySelector('.lb-prev').click(),next:()=>box.querySelector('.lb-next').click()};
  document.body.append(box);render();box.querySelector('.lb-close').focus({preventScroll:true});
}
document.addEventListener('click',e=>{const b=e.target.closest('button.zoom');if(b){e.preventDefault();openLightbox(b);}});
document.addEventListener('keydown',e=>{if(!lightbox)return;if(e.key==='Escape'){e.preventDefault();lightbox.close();}if(e.key==='ArrowRight'){e.preventDefault();lightbox.next();}if(e.key==='ArrowLeft'){e.preventDefault();lightbox.prev();}});

// видео в карточках: играет под курсором
document.querySelectorAll('video[data-hover]').forEach(v=>{
  const card=v.closest('.card')||v.parentElement;
  card.addEventListener('mouseenter',()=>{v.play().catch(()=>{});});
  card.addEventListener('mouseleave',()=>{v.pause();});
});

// фильтр карточек
document.querySelectorAll('.filter').forEach(f=>{
  const target=document.getElementById(f.dataset.target);
  f.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    f.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    const tag=b.dataset.filter;
    target.querySelectorAll('.card').forEach(c=>c.classList.toggle('is-out',tag!=='all'&&!(c.dataset.tags||'').split(' ').includes(tag)));
  });
});
