// Enhance distant forms before they enter view, without work on the Hero screen.
for(const [id,source] of [['trade-in','./trade-widget.js?v=perf-format3'],['feedback','./validation.js?v=perf-format3']]){
 const section=document.getElementById(id);if(!section)continue;
 let pending;
 const start=()=>pending??=import(source).catch(error=>{pending=null;throw error;});
 section.addEventListener('focusin',start,{once:true});
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){observer.disconnect();start();}},{rootMargin:'500px 0px'});
  observer.observe(section);
 }else start();
}
