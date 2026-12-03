import {catalogPriceBounds,normalizePriceRange,selectCatalogProducts} from './catalog-filters.mjs?v=perf-format3';
import {readTradeSelection,saveTradeSelection} from './trade-selection.mjs?v=perf-format3';
import {dailyOffer} from './shop-demo.mjs?v=perf-format3';
import { addToCart } from './cart-loader.js?v=perf-format4';
import { catalog } from './catalog-snapshot.mjs?v=perf-format3';
import { loadCatalog } from './catalog-data.mjs?v=perf-format3';
import { formatPrice,calculateConfiguration,accessories } from './pricing.mjs?v=perf-format3';
const $=selector=>document.querySelector(selector), products=catalog.products;
const search=$('#catalog-model-search');
document.querySelector('#model-grid').addEventListener('click',event=>{const button=event.target.closest('[data-add-cart]');if(button)addToCart(button.closest('[data-product-id]').dataset.productId);});
const cardById=new Map([...document.querySelectorAll('[data-product-id]')].map(card=>[card.dataset.productId,card]));
const searchFields=[search,$('#model-search'),$('#mobile-model-search')].filter(Boolean);
const storageLabel=n=>n>=1024?`${n/1024} ТБ`:`${n} ГБ`;
const priceBounds=catalogPriceBounds(products);
const priceFields=[$('#price-min'),$('#price-max')],rangeFields=[$('#price-min-range'),$('#price-max-range')];
for(const el of [...priceFields,...rangeFields]){el.min=String(priceBounds.min);el.max=String(priceBounds.max);}
function paintRange(){
 const low=100*(Number(rangeFields[0].value)-priceBounds.min)/(priceBounds.max-priceBounds.min);
 const high=100*(Number(rangeFields[1].value)-priceBounds.min)/(priceBounds.max-priceBounds.min);
 const rail=$('.price-range');rail.style.setProperty('--range-low',`${low}%`);rail.style.setProperty('--range-high',`${high}%`);
 rangeFields[0].style.zIndex=low>95?'4':'2';
}
function normalizePrices(){
 const values=normalizePriceRange(priceFields[0].value,priceFields[1].value,priceBounds);
 values.forEach((value,i)=>{priceFields[i].value=String(value);rangeFields[i].value=String(value);});
}
function filterCards(){
 paintRange();
 const query=search.value.trim(),trade=readTradeSelection();
 const matches=selectCatalogProducts(products,{query,generation:$('#filter-generation').value,series:$('#filter-series').value,min:priceFields[0].value,max:priceFields[1].value,sort:$('#catalog-sort').value});
 const visible=new Set(matches.map(p=>p.id));
 for(const p of products){
  const card=cardById.get(p.id);card.hidden=!visible.has(p.id);
  // Comparison stays complete: catalog filters must not hide comparison rows.
  let topup=card.querySelector('.catalog-topup');
  if(!topup){topup=document.createElement('p');topup.className='catalog-topup';card.querySelector('.model-price').after(topup);}
  topup.hidden=!trade;
  topup.textContent=trade?`З вашим iPhone: доплата від ${formatPrice(Math.max(0,p.price-trade.amount))}`:'';
  card.querySelector('[data-add-cart]').firstChild.textContent=trade?'Обміняти':'У кошик';
 }
 const ordered=matches.map(p=>cardById.get(p.id));
 const current=[...$('#model-grid').children].filter(card=>!card.hidden);
 if(ordered.some((card,i)=>card!==current[i]))$('#model-grid').append(...ordered);
 $('#search-empty').classList.toggle('hidden',matches.length!==0);
 $('#catalog-result-count').textContent=`Знайдено: ${matches.length} з ${products.length} моделей`;
 $('#catalog-status').textContent=matches.length?'Ціни вказані для базової комплектації. Колір, пам’ять та аксесуар можна змінити в конфігураторі.':'Змініть ціну або скиньте фільтри, щоб побачити інші моделі.';
 $('#concept-search-link').hidden=!(query&&'iphone 18 pro'.includes(query.toLocaleLowerCase('uk')));
 $('#catalog-trade-banner').hidden=!trade;
 if(trade)$('#catalog-trade-label').textContent=`Ваш ${trade.name}: зараховуємо ${formatPrice(trade.amount)}`;
 const selected=products.find(p=>p.name.toLocaleLowerCase('uk')===query.toLocaleLowerCase('uk'));
 if(selected){$('#config-model').value=selected.id;updateConfigModel();}
}
for(const field of searchFields)for(const event of ['input','change'])field.addEventListener(event,()=>{for(const other of searchFields)if(other!==field)other.value=field.value;filterCards();});
for(const el of priceFields){el.addEventListener('input',filterCards);el.addEventListener('change',()=>{normalizePrices();filterCards();});}
rangeFields.forEach((el,i)=>el.addEventListener('input',()=>{
 priceFields[i].value=el.value;
 if(Number(rangeFields[0].value)>Number(rangeFields[1].value)){rangeFields[1-i].value=el.value;priceFields[1-i].value=el.value;}
 filterCards();
}));
for(const id of ['filter-generation','filter-series','catalog-sort'])$('#'+id).addEventListener('change',filterCards);
$('#model-reset').addEventListener('click',()=>{
 searchFields.forEach(field=>field.value='');$('#filter-generation').value='';$('#filter-series').value='';$('#catalog-sort').value='default';
 priceFields[0].value=String(priceBounds.min);priceFields[1].value=String(priceBounds.max);normalizePrices();filterCards();search.focus();
});
$('#catalog-trade-clear').addEventListener('click',()=>saveTradeSelection(null));
window.addEventListener('trade-selection-change',filterCards);
window.addEventListener('exchange-catalog-reset',()=>$('#model-reset').click());
let toastTimer;
function showCartToast(message){
 clearTimeout(toastTimer);$('#catalog-added-text').textContent=message;$('#catalog-added').hidden=false;document.body.classList.add('cart-toast-visible');
 toastTimer=setTimeout(()=>{$('#catalog-added').hidden=true;document.body.classList.remove('cart-toast-visible');},6500);
}
$('#catalog-added-close').addEventListener('click',()=>{$('#catalog-added').hidden=true;document.body.classList.remove('cart-toast-visible');clearTimeout(toastTimer);});
window.addEventListener('cart-add-failed',event=>showCartToast(event.detail));
window.addEventListener('cart-product-added',event=>{
 const config=event.detail,trade=readTradeSelection();
 showCartToast(`Товар додано в кошик: ${config.name}.`);
 if(trade){window.dispatchEvent(new CustomEvent('exchange-target-select',{detail:config.key}));location.hash='cart-exchange';requestAnimationFrame(()=>$('#cart-exchange').scrollIntoView({block:'start',behavior:'instant'}));}
});
let displayedOfferDay='';
function renderCatalogOffer(){if(!$('#catalog-filter-panel').open)return;const offer=dailyOffer();if(displayedOfferDay===offer.day)return;displayedOfferDay=offer.day;$('#catalog-offer-title').textContent=offer.title;$('#catalog-offer-description').textContent=offer.description;}
setInterval(renderCatalogOffer,30000);
// Collapse the filter panel on phones; retain its state until the breakpoint changes.
const mobileFilters=matchMedia('(max-width: 767px)');
const syncFilterPanel=()=>{$('#catalog-filter-panel').open=!mobileFilters.matches;};
mobileFilters.addEventListener('change',syncFilterPanel);syncFilterPanel();
$('#catalog-filter-panel').addEventListener('toggle',renderCatalogOffer);renderCatalogOffer();
function options(select,values,label=String){select.replaceChildren(...values.map(value=>new Option(label(value),String(value))));select.disabled=!values.length;}
function updateSummary(){
 const p=products.find(p=>p.id===$('#config-model').value);
 $('#summary-model').textContent=p?.name||'Модель не обрано';$('#summary-color').textContent=$('#config-color').value||'—';
 $('#summary-storage').textContent=$('#config-storage').value?storageLabel(Number($('#config-storage').value)):'—';
 let config;
 try { if(p)config=calculateConfiguration(p.id,{color:$('#config-color').value,storage:Number($('#config-storage').value),accessory:$('#config-accessory').value}); } catch {}
 $('#summary-accessory').textContent=config?.accessoryName||'—';
 $('#summary-price').textContent=config?formatPrice(config.price):'—';
 $('#config-price').textContent=config?`Ціна конфігурації: ${formatPrice(config.price)}`:'Оберіть модель і сумісні параметри';
 $('#config-breakdown').textContent=config?`База ${formatPrice(config.basePrice)} + пам’ять ${formatPrice(config.storageExtra)} + колір ${formatPrice(config.colorExtra)} + аксесуар ${formatPrice(config.accessoryExtra)}.`:'';
 $('#config-add').disabled=!config;
}
function updateConfigModel(){
 const p=products.find(p=>p.id===$('#config-model').value);
 options($('#config-color'),p?.colors||[],color=>`${color} (+${formatPrice(calculateConfiguration(p.id,{color}).colorExtra)})`);
 options($('#config-storage'),p?.storage||[],size=>`${storageLabel(size)} (+${formatPrice(calculateConfiguration(p.id,{storage:size}).storageExtra)})`);
 options($('#config-accessory'),p?accessories.map(item=>item.id):[],id=>{const item=accessories.find(item=>item.id===id);return `${item.name} (+${formatPrice(item.price)})`;});
 updateSummary();
}
$('#config-model').addEventListener('change',updateConfigModel);
$('#config-form').addEventListener('change',updateSummary);
$('#config-form').addEventListener('submit',e=>e.preventDefault());
$('#config-add').addEventListener('click',()=>addToCart($('#config-model').value,{color:$('#config-color').value,storage:Number($('#config-storage').value),accessory:$('#config-accessory').value}));
document.querySelectorAll('[data-configure]').forEach(button=>button.addEventListener('click',()=>{
 $('#config-model').value=button.dataset.configure;updateConfigModel();$('#config-model').focus();$('#configurator').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}));
const initialQuery=new URLSearchParams(location.search).get('q');
if(initialQuery)for(const field of searchFields)field.value=initialQuery.slice(0,100);
updateConfigModel();filterCards();
// One JSON source with a generated offline copy; never silently mix catalog versions.
loadCatalog().then(fresh=>{
 if(JSON.stringify(fresh)!==JSON.stringify(products))throw new Error('Catalog version changed');
}).catch(()=>{$('#catalog-status').textContent='Завантажено збережену версію каталогу. Оновлення з мережі недоступне.';});
