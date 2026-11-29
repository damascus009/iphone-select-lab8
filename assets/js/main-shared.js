const menu=document.querySelector('#mobile-menu');
menu?.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{menu.open=false}));
menu?.addEventListener('keydown',event=>{if(event.key==='Escape'){menu.open=false;menu.querySelector('summary').focus()}});
const subscription=document.querySelector('#subscribe-form');
subscription?.addEventListener('submit',event=>{event.preventDefault();document.querySelector('#subscribe-message').textContent='Дякуємо! Це демонстраційна форма.';subscription.reset()});

if(!document.querySelector('#catalog-model-search')){
 for(const field of document.querySelectorAll('#model-search,#mobile-model-search'))field.addEventListener('keydown',event=>{
  if(event.key==='Enter'){event.preventDefault();const target=new URL('index.html',location.href);target.searchParams.set('q',field.value.trim());target.hash='models';location.assign(target.href)}
 });
}
