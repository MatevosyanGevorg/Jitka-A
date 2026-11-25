// Строит страницу вкладки из canvas-data.js. Какая вкладка — берётся из адреса: page.html?tab=<id>.
// Типы вкладок: process (путь по шагам), gallery (картинки группами), library (карточки с фильтром), materials (списки материалов).
(function(){
const data=window.CANVAS||{tabs:[]};
const artifacts=data.artifacts||{};
const allTabs=data.tabs||[];
const wanted=new URLSearchParams(location.search).get('tab');
const tab=allTabs.find(t=>t.id===wanted)||(wanted?null:allTabs[0]);
const root=document.getElementById('page');

const NEXT='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>';
const PREV='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>';
const OUT='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg>';
const MARKS={picked:{cls:'',text:'Выбрали'},rejected:{cls:'no',text:'Не подошло'},reserve:{cls:'res',text:'В запасе'},note:{cls:'blue',text:''}};

function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function path(p){if(!p)return '';return /^([a-z]+:|\/|\.\.\/|#)/i.test(p)?p:'../'+p;}
function warn(m){console.warn('Канвас: '+m);}
function plural(n,forms){const a=Math.abs(n)%100,b=a%10;if(a>10&&a<20)return forms[2];if(b>1&&b<5)return forms[1];if(b===1)return forms[0];return forms[2];}
function clamp(n,min,max){return Math.max(min,Math.min(max,n));}
function sid(s){return esc(s.id||'');}

function quoteText(t){t=String(t??'').trim();return /^[«"„“]/.test(t)?t:'«'+t+'»';}
function quote(text,cite){return `<blockquote class="quote"><p>${esc(quoteText(text))}</p>${cite?`<cite>${esc(cite)}</cite>`:''}</blockquote>`;}
function badge(mark,label){
  if(!mark&&!label)return '';
  const m=MARKS[mark]||MARKS.note,text=label||m.text;
  return text?`<span class="badge ${m.cls}">${esc(text)}</span>`:'';
}
function shot(img,withCaption=true,inCard=false){
  const cls=['shot'];
  if(img.mark==='rejected'&&img.dim!==false)cls.push('dim');
  if(img.mark==='picked'&&!inCard)cls.push('picked');
  if(img.contain)cls.push('contain');
  const style=img.ar?` style="--ar:${esc(img.ar)}"`:'';
  let media;
  if(img.video){
    media=`<video data-hover src="${esc(path(img.video))}"${img.src?` poster="${esc(path(img.src))}"`:''} muted loop playsinline preload="none"></video>`;
  }else{
    if(!img.src)warn('у картинки нет src: '+JSON.stringify(img));
    media=`<button class="zoom" type="button" data-full="${esc(path(img.full||img.src))}" data-cap="${esc(img.caption||'')}" data-sub="${esc(img.note||'')}" aria-label="Открыть: ${esc(img.caption||'картинка')}"><img src="${esc(path(img.src))}" alt="${esc(img.alt||img.caption||'')}" loading="lazy"></button>`;
  }
  const cap=withCaption&&img.caption?`<figcaption>${esc(img.caption)}${img.note?`<small>${esc(img.note)}</small>`:''}</figcaption>`:'';
  return `<figure class="${cls.join(' ')}"${style}>${badge(img.mark,img.label)}${media}${cap}</figure>`;
}
function checkTarget(l){
  if(l.artifact&&!artifacts[l.artifact])warn('ссылка на несуществующий материал «'+l.artifact+'»');
  if(l.tab){
    const t=allTabs.find(x=>x.id===l.tab);
    if(!t)warn('ссылка на несуществующую вкладку «'+l.tab+'»');
    else if(l.section&&![...(t.steps||[]),...(t.groups||[])].some(s=>s.id===l.section))warn('во вкладке «'+l.tab+'» нет раздела «'+l.section+'»');
  }
}
// Строка-ссылка: на материал (artifact), на вкладку и раздел (tab, section) или наружу (url, file).
function row(l){
  checkTarget(l);
  const a=l.artifact?artifacts[l.artifact]:null;
  const title=l.title||a?.title||l.url||l.file||'Открыть';
  const note=l.note??a?.kind??'';
  const inner=`<span>${esc(title)}${note?`<small>${esc(note)}</small>`:''}</span>`;
  if(l.artifact)return `<a href="#" data-artifact="${esc(l.artifact)}">${inner}${NEXT}</a>`;
  if(l.tab)return `<a class="tab-link" href="#" data-tab="${esc(l.tab)}" data-section="${esc(l.section||'')}">${inner}${NEXT}</a>`;
  return `<a href="${esc(l.url||path(l.file))}" target="_blank" rel="noopener">${inner}${OUT}</a>`;
}
// Маленькая кнопка-пилюля внизу карточки.
function pill(l){
  checkTarget(l);
  const a=l.artifact?artifacts[l.artifact]:null;
  const title=esc(l.title||a?.title||'Открыть'),main=l.main?' class="main"':'';
  if(l.artifact)return `<a href="#" data-artifact="${esc(l.artifact)}"${main}>${title}</a>`;
  if(l.tab)return `<a href="#" data-tab="${esc(l.tab)}" data-section="${esc(l.section||'')}"${main}>${title}</a>`;
  return `<a href="${esc(l.url||path(l.file))}" target="_blank" rel="noopener"${main}>${title} ${OUT}</a>`;
}
function palette(colors){
  return `<div class="palette">${colors.map(c=>{const color=typeof c==='string'?c:c.color,name=typeof c==='string'?c:(c.name?c.name+' '+c.color:c.color);return `<i style="background:${esc(color)}" title="${esc(name)}"></i>`;}).join('')}</div>`;
}
// Блоки внутри шага. Строка — это абзац.
function block(b){
  if(b==null)return '';
  if(typeof b==='string')return `<p>${esc(b)}</p>`;
  if(b.text!=null)return `<p>${esc(b.text)}</p>`;
  if(b.quote!=null)return quote(b.quote,b.cite);
  if(b.list)return `<ul class="bullets">${b.list.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
  if(b.facts){const n=b.columns||(b.facts.length<=4?b.facts.length:b.facts.length%4===0?4:3);return `<div class="layer-strip" style="--n:${n}">${b.facts.map(f=>`<div>${f.label?`<span>${esc(f.label)}</span>`:''}<b>${esc(f.title||'')}</b>${f.text?`<small>${esc(f.text)}</small>`:''}</div>`).join('')}</div>`;}
  if(b.images)return `<div class="strip c${clamp(b.columns||b.images.length,1,5)}" data-gallery>${b.images.map(i=>shot(i)).join('')}</div>`;
  if(b.videos)return `<div class="videos">${b.videos.map(v=>`<video src="${esc(path(v.src||v))}"${v.poster?` poster="${esc(path(v.poster))}"`:''} controls muted playsinline preload="metadata"></video>`).join('')}</div>`;
  if(b.task!=null)return `<pre class="task">${esc(b.task)}</pre>`;
  if(b.palette)return palette(b.palette);
  if(b.chips)return `<div class="chips">${b.chips.map(c=>`<span class="chip">${esc(c)}</span>`).join('')}</div>`;
  if(b.button){const l=b.button;checkTarget(l);const label=esc(l.title||artifacts[l.artifact]?.title||'Открыть');
    if(l.artifact)return `<a class="open-big" href="#" data-artifact="${esc(l.artifact)}">${label}${NEXT}</a>`;
    if(l.tab)return `<a class="open-big" href="#" data-tab="${esc(l.tab)}" data-section="${esc(l.section||'')}">${label}${NEXT}</a>`;
    return `<a class="open-big" href="${esc(l.url||path(l.file))}" target="_blank" rel="noopener">${label}${OUT}</a>`;}
  if(b.html!=null)return String(b.html);
  warn('неизвестный блок '+JSON.stringify(b));return '';
}
function hero(t,stepButton){
  return `<header class="hero"><div><h1>${esc(t.heading||t.title||'')}</h1>${t.lead?`<p>${esc(t.lead)}</p>`:''}</div>${stepButton?`<button class="primary" id="focus-start" type="button">${esc(t.stepButton||'Показать по шагам')}${NEXT}</button>`:''}</header>`;
}
function groupHead(g,count){
  return `<div class="group-head"><div><h2>${esc(g.title||'')}</h2>${g.text?`<p>${esc(g.text)}</p>`:''}</div>${count?`<span class="count">${esc(count)}</span>`:''}</div>`;
}
function side(s){
  if(!s)return '';
  return `<aside class="stage-artifact">${s.title?`<h3>${esc(s.title)}</h3>`:''}${s.text?`<p>${esc(s.text)}</p>`:''}${(s.links||[]).length?`<div class="stage-links">${s.links.map(row).join('')}</div>`:''}</aside>`;
}
function focusBar(total){
  return `<div class="focus-bar" id="focus-bar" hidden><button type="button" id="focus-exit">Вся карта</button><span id="focus-counter" aria-live="polite">01 / ${String(total).padStart(2,'0')}</span><span class="focus-dots"></span><div><button type="button" id="focus-prev" aria-label="Предыдущий шаг">${PREV}</button><button type="button" id="focus-next" aria-label="Следующий шаг">${NEXT}</button></div></div>`;
}

function renderProcess(t){
  const steps=t.steps||[],stepMode=steps.length>1&&t.stepMode!==false;
  let h=hero(t,stepMode);
  steps.forEach((s,i)=>{
    h+=`<section class="stage" id="${sid(s)}" data-section><div class="stage-index" aria-hidden="true">${String(i+1).padStart(2,'0')}</div><div class="stage-body">${s.kicker?`<p class="kicker">${esc(s.kicker)}</p>`:''}<h2>${esc(s.title||'')}</h2>${(s.body||[]).map(block).join('')}</div>${side(s.side)}</section>`;
  });
  root.innerHTML=h;
  if(stepMode)document.body.insertAdjacentHTML('beforeend',focusBar(steps.length));
}
function renderGallery(t){
  let h=hero(t);
  for(const g of t.groups||[]){
    const imgs=g.images||[];
    const count=g.count??(imgs.length?imgs.length+' '+plural(imgs.length,['картинка','картинки','картинок']):'');
    h+=`<section class="group" id="${sid(g)}" data-section>${groupHead(g,count)}${g.quote?quote(g.quote,g.cite):''}${(g.body||[]).map(block).join('')}<div class="grid g${clamp(g.columns||3,2,4)}" data-gallery>${imgs.map(i=>shot(i)).join('')}</div></section>`;
  }
  root.innerHTML=h;
}
function card(c){
  const cls=['card'];if(c.mark==='picked')cls.push('picked');
  const media=c.image?shot({...c.image,mark:c.mark,label:c.label,caption:c.image.caption||c.title},true,true):'';
  const meta=(c.meta||[]).map(m=>typeof m==='string'?`<p class="meta">${esc(m)}</p>`:`<p class="meta">${m.label?`<b>${esc(m.label)}:</b> `:''}${esc(m.text||'')}</p>`).join('');
  return `<article class="${cls.join(' ')}" data-tags="${esc((c.tags||[]).join(' '))}">${media}<div class="card-body"><h3>${esc(c.title||'')}${c.small?`<small>${esc(c.small)}</small>`:''}</h3>${c.said?`<p class="said">${esc(String(c.said).replace(/^[«"]|[»"]$/g,''))}</p>`:''}${meta}${c.palette?palette(c.palette):''}${c.chips?`<div class="chips">${c.chips.map(x=>`<span class="chip">${esc(x)}</span>`).join('')}</div>`:''}${(c.links||[]).length?`<div class="card-links">${c.links.map(pill).join('')}</div>`:''}</div></article>`;
}
function renderLibrary(t){
  let h=hero(t);
  for(const g of t.groups||[]){
    const cards=g.cards||[],gridId='grid-'+(g.id||Math.random().toString(36).slice(2));
    const count=g.count??(cards.length?cards.length+' '+plural(cards.length,['карточка','карточки','карточек']):'');
    let filter='';
    if((g.filters||[]).length){
      const n=id=>cards.filter(c=>(c.tags||[]).includes(id)).length;
      filter=`<div class="filter" data-target="${esc(gridId)}"><button type="button" data-filter="all" aria-pressed="true">Все · ${cards.length}</button>${g.filters.map(f=>`<button type="button" data-filter="${esc(f.id)}" aria-pressed="false">${esc(f.title)} · ${n(f.id)}</button>`).join('')}</div>`;
    }
    h+=`<section class="group" id="${sid(g)}" data-section>${groupHead(g,count)}${g.quote?quote(g.quote,g.cite):''}${filter}<div class="grid g${clamp(g.columns||3,2,4)}" id="${esc(gridId)}" data-gallery>${cards.map(card).join('')}</div></section>`;
  }
  root.innerHTML=h;
}
function renderMaterials(t){
  let h=hero(t);
  for(const g of t.groups||[]){
    h+=`<section id="${sid(g)}" class="evidence-group" data-section><div><h2>${esc(g.title||'')}</h2>${g.text?`<p>${esc(g.text)}</p>`:''}</div><div class="file-list">${(g.files||[]).map(row).join('')}</div></section>`;
  }
  root.innerHTML=h;
}

if(!tab){root.innerHTML=`<p class="empty-page">Вкладка «${esc(wanted)}» не найдена в canvas-data.js.</p>`;return;}
document.title=(tab.title||'')+' · '+(data.brand||data.title||'Канвас');
const type=tab.type||(tab.steps?'process':(tab.groups||[]).some(g=>g.cards)?'library':(tab.groups||[]).some(g=>g.files)?'materials':'gallery');
({process:renderProcess,gallery:renderGallery,library:renderLibrary,materials:renderMaterials}[type]||renderGallery)(tab);
})();
