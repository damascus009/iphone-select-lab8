import { addToCart } from './cart.js?v=exchange1';
import { catalog } from './catalog-snapshot.mjs?v=config2';
import { loadCatalog } from './catalog-data.mjs?v=prices1';
import { formatPrice,calculateConfiguration,accessories } from './pricing.mjs?v=config2';
const $=selector=>document.querySelector(selector), products=catalog.products;
const search=$('#catalog-model-search');
const searchFields=[search,$('#model-search'),$('#mobile-model-search')].filter(Boolean);
const storageLabel=n=>n===1024?'1 ТБ':`${n} ГБ`;
function filterCards(){
 const query=search.value.trim().toLocaleLowerCase('uk');let count=0;
 const conceptVisible='iphone 18 pro'.includes(query);
 $('#iphone18-featured').hidden=!conceptVisible;
 for(const p of products){const visible=p.name.toLocaleLowerCase('uk').includes(query);
  document.querySelector(`[data-product-id="${p.id}"]`).hidden=!visible;
  document.querySelector(`[data-compare-model="${p.id}"]`).hidden=!visible;
  if(visible)count++;
 }
 $('#previous-models-heading').hidden=count===0;
 $('#search-empty').classList.toggle('hidden',count!==0||conceptVisible);
 $('#catalog-status').textContent=`Моделей знайдено: ${conceptVisible?'концепт iPhone 18 Pro та ':''}${count} (попередні покоління).`;
 const selected=products.find(p=>p.name.toLocaleLowerCase('uk')===query);
 if(selected){$('#config-model').value=selected.id;updateConfigModel();}
}
for(const field of searchFields)for(const event of ['input','change'])field.addEventListener(event,()=>{for(const other of searchFields)if(other!==field)other.value=field.value;filterCards();});
$('#model-reset').addEventListener('click',()=>{searchFields.forEach(field=>field.value='');filterCards();search.focus();});
function options(select,values,label=String){select.replaceChildren(...values.map(value=>new Option(label(value),String(value))));select.disabled=!values.length;}
function updateSummary(){
 const p=products.find(p=>p.id===$('#config-model').value);
 $('#summary-model').textContent=p?.name||'Модель не обрано';$('#summary-color').textContent=$('#config-color').value||'—';
 $('#summary-storage').textContent=$('#config-storage').value?storageLabel(Number($('#config-storage').value)):'—';
 let config;
 try { if(p)config=calculateConfiguration(p.id,{color:$('#config-color').value,storage:Number($('#config-storage').value),accessory:$('#config-accessory').value}); } catch {}
 $('#summary-accessory').textContent=config?.accessoryName||'—';
 $('#summary-price').textContent=config?formatPrice(config.price):'—';
 $('#config-price').textContent=config?`Навчальна ціна конфігурації: ${formatPrice(config.price)}`:'Оберіть модель і сумісні параметри';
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
 $('#catalog-status').textContent=`Каталог попередніх поколінь: ${fresh.length} моделей. iPhone 18 Pro представлено окремим концептом.`;
}).catch(()=>{$('#catalog-status').textContent='Завантажено збережену версію каталогу. Оновлення з мережі недоступне.';});
