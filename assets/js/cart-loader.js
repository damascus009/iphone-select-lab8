// Show the saved count immediately; initialize the full cart when it is needed.
import {cleanCart,cartCount} from './cart-state.mjs?v=perf-format3';
let initial={};try{initial=cleanCart(JSON.parse(localStorage.getItem('iphone-select-cart-v1')));}catch{}
const count=cartCount(initial);
document.querySelectorAll('#cart-count,[data-cart-count]').forEach(node=>node.textContent=String(count));
document.querySelector('.mobile-cart-link')?.setAttribute('aria-label',`Кошик, товарів: ${count}`);
let pending;
function loadCart(){return pending??=import('./cart.js?v=perf-format4').catch(error=>{pending=null;throw error;});}
export async function addToCart(id,selection){
 try{return (await loadCart()).addToCart(id,selection);}
 catch{window.dispatchEvent(new CustomEvent('cart-add-failed',{detail:'Не вдалося відкрити кошик. Спробуйте ще раз.'}));}
}
const onHash=()=>{if(['#cart','#cart-exchange'].includes(location.hash))loadCart();};
window.addEventListener('hashchange',onHash);onHash();
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){observer.disconnect();loadCart();}},{rootMargin:'400px 0px'});
 observer.observe(document.querySelector('#cart'));
}else loadCart();
