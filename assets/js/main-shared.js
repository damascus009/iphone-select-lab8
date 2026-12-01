const menu=document.querySelector('#mobile-menu');
menu?.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{menu.open=false}));
menu?.addEventListener('keydown',event=>{if(event.key==='Escape'){menu.open=false;menu.querySelector('summary').focus()}});
const subscription=document.querySelector('#subscribe-form');
subscription?.addEventListener('submit',event=>{event.preventDefault();document.querySelector('#subscribe-message').textContent='Дякуємо! Це демонстраційна форма.';subscription.reset()});

import './model-picker.js';
