const menu=document.querySelector('#mobile-menu');
menu?.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{menu.open=false}));
menu?.addEventListener('keydown',event=>{if(event.key==='Escape'){menu.open=false;menu.querySelector('summary').focus()}});
document.querySelector('.mobile-cart-link')?.addEventListener('click',()=>{if(menu)menu.open=false});
const subscription=document.querySelector('#subscribe-form');
subscription?.addEventListener('submit',event=>{event.preventDefault();document.querySelector('#subscribe-message').textContent='Дякуємо! Це демонстраційна форма.';subscription.reset()});

// The model picker is optional until its trigger is used.
const pickerTriggers=[...document.querySelectorAll('[data-model-picker]')];
let pickerLoading=false;
async function loadPicker(event){
 if(pickerLoading)return;pickerLoading=true;const trigger=event.currentTarget;
 try{await import('./model-picker.js?v=perf-format3');pickerTriggers.forEach(button=>button.removeEventListener('click',loadPicker));trigger.click();}
 catch{pickerLoading=false;}
}
pickerTriggers.forEach(button=>button.addEventListener('click',loadPicker));
function syncHashClass(){document.documentElement.classList.toggle('has-target',!!location.hash);}
syncHashClass();window.addEventListener('hashchange',syncHashClass);

// Resolve anchors after styles/fonts have formed the page's actual layout.
function alignHashTarget() {
 let id;
 try { id=decodeURIComponent(location.hash.slice(1)); } catch { return; }
 const target=id && document.getElementById(id);
 if(target) requestAnimationFrame(()=>target.scrollIntoView({block:'start',behavior:'instant'}));
}
window.addEventListener('hashchange',alignHashTarget);
window.addEventListener('pageshow',alignHashTarget);
if(document.readyState==='complete')alignHashTarget();
