// Оболочка канваса: шапка, вкладки, разделы слева, страница во фрейме и просмотр материала с кнопкой «Назад».
// Все данные берутся из canvas-data.js (window.CANVAS). Работает и с диска (file://), и с сервера.
const config=window.CANVAS||{tabs:[]};
const artifacts=config.artifacts||{};
const tabsData=(config.tabs||[]).map(tab=>({...tab,sections:sectionsOf(tab),file:tab.file||'pages/page.html?tab='+encodeURIComponent(tab.id)}));
const tabs=document.querySelector('#tabs'),content=document.querySelector('#content');
const sidebar=document.querySelector('#sidebar'),sections=document.querySelector('#sections');
const original=document.querySelector('#original'),panels=new Map(),lastSection=new Map(),activeSection=new Map();
const brand=document.querySelector('#brand');
const LOCAL=location.protocol==='file:';
const TARGET=LOCAL?'*':location.origin;
const VERSION=String(config.version||'1');
const BRAND=config.brand||config.title||'Канвас';
let current=tabsData[0]?.id||'',requested='';

function sectionsOf(tab){
 const list=tab.steps||tab.groups||[];
 return list.filter(s=>s.id).map(s=>({id:s.id,title:s.nav||s.title||s.id}));
}
function el(tag,props={}){return Object.assign(document.createElement(tag),props);}
function localURL(file){const url=new URL(file,location.href);if(!LOCAL&&url.pathname.endsWith('.html'))url.searchParams.set('v',VERSION);return url.href;}
function currentHash(){return '#'+current+(requested?'/'+requested:'');}
function highlight(section){
 for(const a of sections.children){
  if(a.dataset.section!==section){a.removeAttribute('aria-current');continue;}
  a.setAttribute('aria-current','location');
  // на телефоне разделы идут строкой — прокручиваем её к текущему
  if(sidebar.scrollWidth>sidebar.clientWidth+4){const r=a.getBoundingClientRect(),box=sidebar.getBoundingClientRect();sidebar.scrollBy({left:r.left-box.left-box.width/2+r.width/2,behavior:'smooth'});}
 }
}

document.querySelector('.brand-word').textContent=BRAND;
document.querySelector('#subtitle').textContent=config.subtitle||'';
document.title=BRAND;

if(!tabsData.length){document.querySelector('#empty').textContent='В canvas-data.js нет ни одной вкладки.';}
for(const item of tabsData){
 const tab=el('button',{textContent:item.title,id:'tab-'+item.id,type:'button'});
 tab.setAttribute('role','tab');tab.setAttribute('aria-controls','panel-'+item.id);tab.setAttribute('aria-selected','false');tab.tabIndex=-1;
 tab.onclick=()=>navigate(item.id,lastSection.get(item.id)||'');
 tab.onkeydown=e=>{const list=[...tabs.children],i=list.indexOf(tab);const n=e.key==='ArrowRight'?(i+1)%list.length:e.key==='ArrowLeft'?(i-1+list.length)%list.length:e.key==='Home'?0:e.key==='End'?list.length-1:null;if(n!==null){e.preventDefault();list[n].focus();list[n].click();}};
 tabs.append(tab);
}
const reader=el('section',{className:'reader-panel',hidden:true});reader.setAttribute('aria-label','Просмотр материала');
const toolbar=el('div',{className:'reader-toolbar'});
const back=el('button',{type:'button'});back.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg><span>Назад к карте</span>';
const readerKind=el('span',{className:'reader-kind'});
const readerTitle=el('strong');
const download=el('a',{textContent:'Исходник'});download.setAttribute('download','');
const readerFrame=el('iframe',{title:'Материал проекта'});
back.onclick=()=>navigate(current,requested);
toolbar.append(back,readerKind,readerTitle,download);reader.append(toolbar,readerFrame);content.append(reader);

function navigate(id,section=''){
 const hash='#'+id+(section?'/'+encodeURIComponent(section):'');
 if(location.hash!==hash)history.pushState(null,'',hash);
 show(id,section);
}
brand.onclick=e=>{e.preventDefault();if(tabsData[0])navigate(tabsData[0].id,'');};
function jump(record,section){
 if(!record.loaded)return;
 record.frame.contentWindow.postMessage({type:'canvas-section',id:section||''},TARGET);
}
function makePanel(item){
 const panel=el('div',{className:'panel',id:'panel-'+item.id});panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby','tab-'+item.id);
 const frame=el('iframe',{title:item.title,src:localURL(item.file)});
 const record={panel,item,frame,loaded:false};panels.set(item.id,record);content.append(panel);panel.append(frame);
 frame.onload=()=>{record.loaded=true;if(!reader.hidden)return;if(current===item.id)jump(record,requested);};
 return record;
}
function reveal(node){node.classList.remove('is-entering');void node.offsetWidth;node.classList.add('is-entering');}
function show(id,section=''){
 const item=tabsData.find(t=>t.id===id)||tabsData[0];
 if(!item)return;
 if(section&&!item.sections.some(s=>s.id===section))section='';
 const restoring=current===item.id&&requested===section&&panels.has(item.id);
 const wasReader=!reader.hidden;
 reader.hidden=true;
 const switching=current!==item.id||wasReader;
 current=item.id;requested=section;lastSection.set(item.id,section);
 document.title=item.title+' · '+BRAND;
 original.hidden=false;original.href=localURL(item.file);
 document.querySelector('#empty').hidden=true;
 for(const tab of tabs.children){const selected=tab.id==='tab-'+item.id;tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;}
 sidebar.hidden=!item.sections.length;
 const numbered=item.numbered??(item.type==='process'||!!item.steps);
 sections.replaceChildren(...item.sections.map((s,i)=>{const link=el('a',{href:'#'+item.id+'/'+s.id});link.innerHTML=(numbered?'<b>'+String(i+1).padStart(2,'0')+'</b>':'')+'<span></span>';link.querySelector('span').textContent=s.title;link.dataset.section=s.id;link.onclick=e=>{e.preventDefault();navigate(item.id,s.id);};return link;}));
 highlight(section||activeSection.get(item.id)||item.sections[0]?.id);
 const record=panels.get(item.id)||makePanel(item);
 for(const [key,value] of panels)value.panel.hidden=key!==item.id;
 if(switching)reveal(record.panel);
 if(!restoring)jump(record,section);
}
function showArtifact(id){
 const item=artifacts[id];
 if(!item){console.warn('Канвас: нет материала «'+id+'» в artifacts');show(current||tabsData[0]?.id);return;}
 document.querySelector('#empty').hidden=true;
 for(const record of panels.values())record.panel.hidden=true;
 sidebar.hidden=true;reader.hidden=false;reveal(reader);
 readerTitle.textContent=item.title;readerFrame.title=item.title;
 readerKind.textContent=item.kind||'';readerKind.hidden=!item.kind;
 const url=localURL(item.file);
 try{readerFrame.contentWindow.location.replace(url);}catch{readerFrame.src=url;}
 download.hidden=!item.source;if(item.source)download.href=localURL(item.source);
 original.hidden=false;original.href=url;
 document.title=item.title+' · '+BRAND;
 const tab=tabsData.find(t=>t.id===current);
 back.querySelector('span').textContent=tab?'Назад: '+tab.title.toLowerCase():'Назад';
 back.focus({preventScroll:true});
}
function openArtifact(id){
 if(!artifacts[id]){console.warn('Канвас: нет материала «'+id+'» в artifacts');return;}
 history.pushState({artifactOrigin:location.hash||currentHash()},'','#artifact/'+id);
 showArtifact(id);
}
function restore(){
 if(location.hash==='#content'){content.focus();return;}
 let id='',section='';try{[id,section='']=decodeURIComponent(location.hash.slice(1)).split('/');}catch{}
 if(id==='artifact'){showArtifact(section);return;}
 show(id,section);
}
window.addEventListener('message',event=>{
 if(!LOCAL&&event.origin!==location.origin)return;
 const allowed=event.source===readerFrame.contentWindow||[...panels.values()].some(p=>p.frame.contentWindow===event.source);
 if(!allowed)return;
 if(event.data?.type==='open-artifact')openArtifact(event.data.id);
 if(event.data?.type==='open-tab')navigate(event.data.id,event.data.section||'');
 if(event.data?.type==='active-section'&&reader.hidden){
  const record=panels.get(current);
  if(record&&record.frame.contentWindow===event.source){activeSection.set(current,event.data.id);highlight(event.data.id);}
 }
});
addEventListener('popstate',restore);addEventListener('hashchange',restore);
if(tabsData.length)restore();
