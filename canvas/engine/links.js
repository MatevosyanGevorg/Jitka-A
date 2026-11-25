// Ссылки внутри страниц канваса: data-artifact открывает материал в просмотрщике, data-tab — вкладку и раздел.
document.addEventListener('click',event=>{
  const link=event.target.closest('a[data-artifact],a[data-tab]');
  if(!link||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  if(window.parent===window)return;
  event.preventDefault();
  const target=location.protocol==='file:'?'*':location.origin;
  if(link.dataset.artifact)window.parent.postMessage({type:'open-artifact',id:link.dataset.artifact},target);
  else window.parent.postMessage({type:'open-tab',id:link.dataset.tab,section:link.dataset.section||''},target);
});
