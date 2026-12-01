/* Lab 10: independent classic script; no additional ES module/import-map ordering. */
function initializeGallery() {
  'use strict';
  const root = document.querySelector('#media-lab');
  if (!root) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const status = document.querySelector('#media-status');
  const region = root.querySelector('.media-swiper');
  const pause = document.querySelector('#media-pause');
  let swiper;
  let timer = null;
  let manualPause = motion.matches;
  let inView = false;
  let hoverOverride = false;
  let disposed = false;
  const reasons = new Set();
  const clearTimer = () => { clearTimeout(timer); timer = null; };
  const stopped = () => disposed || manualPause || document.hidden || !inView ||
    [...reasons].some(reason => reason !== 'hover' || !hoverOverride);
  const update = () => {
    clearTimer();
    if (!swiper || swiper.destroyed) return;
    const blocked = stopped();
    pause.setAttribute('aria-pressed', String(manualPause));
    pause.textContent = manualPause ? 'Увімкнути автогортання' : 'Зупинити автогортання';
    region.dataset.autoplay = blocked ? 'stopped' : 'running';
    if (status) {
      const message = manualPause ? 'Автогортання вимкнено. Натисни кнопку, щоб увімкнути.' :
        reasons.has('hover') && !hoverOverride ? 'Автогортання на паузі, поки курсор над зображеннями.' :
        blocked ? 'Автогортання на паузі; продовжиться, коли галерея буде видимою.' :
        '9 матеріалів. Плавне автогортання кожні 3,5 с.';
      status.textContent = message;
    }
    if (!blocked) {
      // One clock only: never accumulate background ticks or catch up on return.
      timer = setTimeout(() => {
        timer = null;
        if (stopped() || swiper.destroyed) return;
        if (swiper.animating) { update(); return; }
        swiper.slideNext();
        update();
      }, 3500);
    }
  };
  if (typeof window.Swiper === 'function') {
    swiper = new window.Swiper(region, {
      loop:true, slidesPerView:1, spaceBetween:20, speed:motion.matches?0:600,
      // The visibility-aware clock above owns automatic movement.
      autoplay:false,
      breakpoints:{768:{slidesPerView:2},1024:{slidesPerView:3}},
      navigation:{prevEl:'#media-prev',nextEl:'#media-next'},
      pagination:{el:'.media-pagination',clickable:true},
      keyboard:{enabled:true,onlyInViewport:true},
      a11y:{prevSlideMessage:'Попередній слайд',nextSlideMessage:'Наступний слайд',paginationBulletMessage:'Перейти до слайда {{index}}',slideLabelMessage:'{{index}} з {{slidesLength}}'},
      on:{init(s){region.dataset.ready='true';region.dataset.active=String(s.realIndex);},slideChange(s){region.dataset.active=String(s.realIndex);update();}}
    });
    root.querySelector('.media-controls').hidden=false;
    status.textContent='9 матеріалів. Автогортання кожні 3,5 с; наведи курсор або зупини кнопкою.';
    pause.addEventListener('click',()=>{manualPause=!manualPause;hoverOverride=!manualPause && reasons.has('hover');update();});
    region.addEventListener('mouseenter',()=>{reasons.add('hover');update();});
    region.addEventListener('mouseleave',()=>{reasons.delete('hover');hoverOverride=false;update();});
    region.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))reasons.add('focus');update();});
    region.addEventListener('focusout',e=>{if(!region.contains(e.relatedTarget)){reasons.delete('focus');update();}});
    update();
  } else {
    region.dataset.ready='fallback';
    status.textContent='Слайдер тимчасово недоступний. Усі 9 матеріалів показано сіткою.';
  }
  const observer = new IntersectionObserver(entries => {
    inView = entries[0].isIntersecting && entries[0].intersectionRatio >= 0.15;
    update();
  }, { threshold: 0.15 });
  observer.observe(region);
  if (window.Fancybox) {
    window.Fancybox.bind('[data-fancybox="coffee-gallery"]',{
      Carousel:{transition:motion.matches?'none':'fade'},
      Images:{Panzoom:{maxScale:3}},
      Toolbar:{display:{left:['infobar'],middle:[],right:['zoomIn','zoomOut','toggle1to1','close']}},
      on:{ready(){reasons.add('lightbox');swiper?.keyboard.disable();update();},destroy(){reasons.delete('lightbox');swiper?.keyboard.enable();update();}}
    });
    root.dataset.fancybox='ready';
    document.querySelector('#lightbox-status').textContent='Натисни зображення: доступні галерея, масштабування та закриття клавішею Escape.';
  } else root.dataset.fancybox='fallback';
  document.addEventListener('visibilitychange',update);
  motion.addEventListener('change',()=>{if(motion.matches)manualPause=true;if(swiper)swiper.params.speed=motion.matches?0:600;update();});
  addEventListener('pagehide',e=>{if(e.persisted){reasons.add('hidden');update();}else{disposed=true;clearTimer();observer.disconnect();swiper?.destroy(true,true);window.Fancybox?.unbind('[data-fancybox="coffee-gallery"]');}});
  addEventListener('pageshow',()=>{reasons.delete('hidden');update();});
}

// Load the two gallery plugins only when the gallery is approached or focused.
(() => {
 const root=document.querySelector('#media-lab');
 const source=document.querySelector('#gallery-dependencies');
 if(!root||!source)return;
 let started=false;
 function loadAsset(element){
  return new Promise((resolve,reject)=>{
   const node=document.createElement(element.tagName.toLowerCase());
   if(element.tagName==='LINK'){node.rel='stylesheet';node.href=element.href;}
   else{node.src=element.src;node.async=true;}
   node.onload=resolve;node.onerror=reject;document.head.append(node);
  });
 }
 async function start(){
  if(started)return;started=true;observer.disconnect();
  try{
   await Promise.all([...source.content.querySelectorAll('link,script')].map(loadAsset));
   initializeGallery();
  }catch{
   root.dataset.fancybox='fallback';
   document.querySelector('#media-status').textContent='Галерею показано сіткою: бібліотека тимчасово недоступна. Зображення можна відкрити за посиланнями.';
  }
 }
 const observer=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting))start();},{rootMargin:'800px 0px'});
 observer.observe(root);root.addEventListener('focusin',start,{once:true});
})();
