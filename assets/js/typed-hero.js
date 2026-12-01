/* The Hero animation remains independent from the lazy gallery. */
(() => {
 const target=document.querySelector('#media-typed'),button=document.querySelector('#typed-pause');
 if(!target||!button||typeof window.Typed!=='function')return;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');if(motion.matches)return;
 let paused=false;
 const typed=new window.Typed(target,{strings:['Порівнюй моделі.','Розглядай деталі.','Обирай свій iPhone.'],typeSpeed:55,backSpeed:30,backDelay:1800,loop:true,showCursor:true});
 button.hidden=false;
 button.addEventListener('click',()=>{paused=!paused;paused?typed.stop():typed.start();button.setAttribute('aria-pressed',String(paused));button.setAttribute('aria-label',paused?'Продовжити анімацію тексту':'Зупинити анімацію тексту')});
 document.addEventListener('visibilitychange',()=>{if(document.hidden||paused)typed.stop();else typed.start()});
 motion.addEventListener('change',()=>{if(motion.matches){typed.destroy();target.textContent='Порівнюй моделі. Розглядай деталі. Обирай свій iPhone.';button.hidden=true;paused=true}});
 addEventListener('pagehide',event=>{if(event.persisted)typed.stop();else typed.destroy()});
 addEventListener('pageshow',()=>{if(!paused)typed.start()});
})();
