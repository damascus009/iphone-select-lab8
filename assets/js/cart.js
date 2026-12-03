import {readTradeSelection,saveTradeSelection} from './trade-selection.mjs?v=perf-format3';
import {exchangeQuote,exchangeReceipt,tradeDescription} from './trade-exchange.mjs?v=perf-format3';
import {formatPrice,cartTotal,cleanCart,changeQuantity,receipt,cartCount,cartLimitMessage,CART_LIMITS} from './cart-state.mjs?v=perf-format3';
import {calculateConfiguration,configurationForKey,configurationDescription} from './pricing.mjs?v=perf-format3';
import {dailyOffer,offerTotals,DELIVERY_STAGES,DELIVERY_STEP_MS,deliveryStage} from './shop-demo.mjs?v=perf-format3';
const key='iphone-select-cart-v1',list=document.querySelector('#cart-lines'),status=document.querySelector('#cart-status'),checkout=document.querySelector('#cart-checkout'),result=document.querySelector('#cart-receipt');
let cart={},exchangeTarget='',cartSectionVisible=false;
function syncCartBar(){const bar=document.querySelector('#shop-cart-bar');document.body.classList.toggle('has-cart-bar',!!bar&&!bar.hidden);document.body.classList.toggle('cart-target',['#cart','#cart-exchange'].includes(location.hash));}
window.addEventListener('hashchange',syncCartBar);
const read=key=>{try{return localStorage.getItem(key);}catch{return null;}};
const write=(key,value)=>{try{localStorage.setItem(key,value);return true;}catch{return false;}};
let appliedDay=read('iphone-select-offer-applied')||'',seenDay=read('iphone-select-offer-seen')||'';
let currentDay=dailyOffer().day;
try{
 const raw=JSON.parse(read(key));cart=cleanCart(raw);
 if(raw&&JSON.stringify(raw)!==JSON.stringify(cart)){
  write(key,JSON.stringify(cart));status.textContent='Кошик приведено до нових лімітів: до 5 конфігурацій, 3 одиниць кожної та 10 товарів загалом.';
 }
}catch{}
function render(){
 const count=Object.values(cart).reduce((sum,n)=>sum+n,0);
 document.querySelectorAll('#cart-count,[data-cart-count]').forEach(el=>el.textContent=String(count));
 if(!list)return;
 list.replaceChildren();let total=0;
 for(const [id,quantity]of Object.entries(cart)){
  const config=configurationForKey(id),description=configurationDescription(config);
  total+=quantity;const row=document.createElement('li'),name=document.createElement('span');
  const title=document.createElement('strong');title.textContent=config.name;
  const details=document.createElement('small');details.textContent=description;
  const amount=document.createElement('span');amount.textContent=`${formatPrice(config.price)} × ${quantity} шт. = ${formatPrice(config.price*quantity)}`;
  name.className='cart-item-info';name.append(title,details,amount);row.append(name);
  for(const [label,next]of [['−',quantity-1],['+',quantity+1],['Видалити',0]]){
   const button=document.createElement('button');button.type='button';button.textContent=label;button.setAttribute('aria-label',`${label==='−'?'Зменшити кількість':label==='+'?'Збільшити кількість':'Видалити'} ${config.name}, ${description}`);button.disabled=label==='+'&&!!cartLimitMessage(cart,id,next);
   button.addEventListener('click',()=>update(id,next));row.append(button);
  }list.append(row);
 }
 document.querySelectorAll('#cart-count,[data-cart-count]').forEach(el=>el.textContent=String(total));
 document.querySelector('.mobile-cart-link')?.setAttribute('aria-label',`Кошик, товарів: ${total}`);checkout.disabled=!total;
 const totals=offerTotals(cart,appliedDay);
 document.querySelector('#cart-subtotal').textContent=`Сума товарів: ${formatPrice(totals.subtotal)}`;
 document.querySelector('#cart-discount').textContent=`Знижка: −${formatPrice(totals.discount)}`;
 document.querySelector('#cart-total').textContent=`Разом: ${formatPrice(totals.total)}`;
 document.querySelector('#cart-capacity').textContent=`Конфігурацій: ${Object.keys(cart).length}/${CART_LIMITS.lines} · товарів: ${total}/${CART_LIMITS.total}`;
 document.querySelector('#daily-offer-label').textContent=totals.offer.title+(appliedDay===totals.offer.day?' — застосовано':'');
 document.querySelector('#daily-offer-description').textContent=totals.offer.description;
 if(!total){const empty=document.createElement('li');empty.textContent='Кошик порожній. Оберіть модель у каталозі.';list.append(empty);}
 renderExchange();
 const bar=document.querySelector('#shop-cart-bar');
 if(bar){bar.hidden=!total||cartSectionVisible;syncCartBar();document.querySelector('#shop-cart-summary').textContent=`У кошику: ${total} шт. · ${formatPrice(totals.total)}`;}
}
function update(id,quantity){
 const reason=cartLimitMessage(cart,id,quantity);
 if(reason){status.textContent=reason;window.dispatchEvent(new CustomEvent('cart-add-failed',{detail:reason}));return false;}
 cart=changeQuantity(cart,id,quantity);if(result)result.hidden=true;render();
 try{localStorage.setItem(key,JSON.stringify(cart));status.textContent='Кошик збережено в цьому браузері.';}catch{status.textContent='Кошик доступний до закриття сторінки: сховище браузера недоступне.';}
 return true;
}
export function addToCart(id,selection){
 let config;try{config=calculateConfiguration(id,selection);}catch{return;}
 if(update(config.key,(cart[config.key]||0)+1)){status.textContent='Додано: '+config.name+', '+configurationDescription(config);window.dispatchEvent(new CustomEvent('cart-product-added',{detail:config}));return config;}
 return null;
}
document.querySelectorAll('[data-add-cart]').forEach(button=>button.addEventListener('click',()=>addToCart(button.closest('[data-product-id]').dataset.productId)));
checkout?.addEventListener('click',()=>{
 if(!cartCount(cart))return;
 const totals=offerTotals(cart,appliedDay);
 startOrder(receipt(cart,totals.discount));
});
function renderExchange(){
 const trade=readTradeSelection(),select=document.querySelector('#exchange-target');
 if(!select)return;
 const entries=Object.keys(cart);
 select.replaceChildren(new Option(entries.length?'Оберіть товар із кошика':'Спочатку додайте товар у кошик',''));
 for(const id of entries){const config=configurationForKey(id);select.add(new Option(`${config.name} · ${configurationDescription(config)} · ${formatPrice(config.price)}`,id));}
 if(!entries.includes(exchangeTarget))exchangeTarget='';
 if(!exchangeTarget&&entries.length===1)exchangeTarget=entries[0];
 select.value=exchangeTarget;select.disabled=!entries.length;
 document.querySelector('#exchange-device').textContent=trade?`Ваш iPhone: ${tradeDescription(trade)}. Оцінка: ${formatPrice(trade.amount)}.`:'Спочатку оціни свій iPhone у секції Trade-in.';
 document.querySelector('#exchange-clear').hidden=!trade;
 const quote=exchangeQuote(cart,exchangeTarget,trade);
 document.querySelector('#exchange-totals').hidden=!quote;
 const confirm=document.querySelector('#exchange-confirm');confirm.disabled=!quote;
 const note=document.querySelector('#exchange-note');
 if(quote){
  document.querySelector('#exchange-price').textContent=formatPrice(quote.target.price);
  document.querySelector('#exchange-credit').textContent='−'+formatPrice(quote.credit);
  document.querySelector('#exchange-due').textContent=formatPrice(quote.due);
  confirm.textContent=`Обміняти з доплатою ${formatPrice(quote.due)}`;
  note.textContent='';
 }else{
  confirm.textContent='Обміняти з доплатою';
  note.textContent=!trade?'Збережи оцінку кнопкою «Використати оцінку для обміну» у Trade-in.':!entries.length?'Додай бажаний iPhone із каталогу або конфігуратора у кошик.':'Вибери товар, щоб побачити доплату.';
 }
}
window.addEventListener('exchange-target-select',event=>{if(Object.hasOwn(cart,event.detail)){exchangeTarget=event.detail;renderExchange();}});
document.querySelector('#exchange-target').addEventListener('change',event=>{exchangeTarget=event.target.value;renderExchange();});
document.querySelector('#exchange-clear').addEventListener('click',()=>saveTradeSelection(null));
window.addEventListener('trade-selection-change',renderExchange);
document.querySelector('#exchange-confirm').addEventListener('click',()=>{
 const quote=exchangeQuote(cart,exchangeTarget,readTradeSelection());
 if(!quote){renderExchange();return;}
 const text=exchangeReceipt(quote);
 // Move exactly one selected unit into the order, leaving all other cart items.
 if(!update(exchangeTarget,cart[exchangeTarget]-1))return;
 saveTradeSelection(null);
 status.textContent='Обмін оформлено. Підсумок — у замовленні.';
 startOrder(text);
});
function startOrder(text){
 result.textContent=text;result.hidden=true;
 order={startedAt:Date.now(),text};write('iphone-select-demo-order',JSON.stringify(order));renderOrder();
 document.querySelector('#demo-delivery details').open=true;
 const title=document.querySelector('#delivery-title');title.setAttribute('tabindex','-1');title.focus({preventScroll:true});
 document.querySelector('#demo-delivery').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
window.addEventListener('storage',event=>{if(event.key!==key)return;try{cart=cleanCart(JSON.parse(event.newValue));}catch{cart={};}if(result)result.hidden=true;render();});
render();

const offerDialog=document.querySelector('#daily-offer-dialog');
function showOffer(){
 if(offerDialog.open||document.querySelector('dialog[open]'))return;
 const offer=dailyOffer();
 document.querySelector('#offer-dialog-title').textContent=offer.title;
 document.querySelector('#offer-dialog-description').textContent=offer.description;
 document.querySelector('#offer-dialog-day').textContent=`Пропозиція на ${offer.day}. Зміна щодня опівночі за Києвом.`;
 offerDialog.showModal();document.documentElement.classList.add('model-picker-open');seenDay=offer.day;write('iphone-select-offer-seen',seenDay);
}
document.querySelector('#daily-offer-open').addEventListener('click',showOffer);
document.querySelector('#offer-apply').addEventListener('click',()=>{
 appliedDay=dailyOffer().day;write('iphone-select-offer-applied',appliedDay);offerDialog.close();render();
 status.textContent='Пропозицію дня застосовано.';
});
document.querySelector('#offer-remove').addEventListener('click',()=>{appliedDay='';write('iphone-select-offer-applied','');render();});
offerDialog.querySelectorAll('[data-close-offer]').forEach(button=>button.addEventListener('click',()=>offerDialog.close()));
offerDialog.addEventListener('close',()=>document.documentElement.classList.remove('model-picker-open'));
function maybeShowOffer(){if(order||readTradeSelection())return;if(location.hash==='#cart'&&cartCount(cart)&&seenDay!==dailyOffer().day)showOffer();}
window.addEventListener('hashchange',maybeShowOffer);
setTimeout(maybeShowOffer,800);
setInterval(()=>{if(currentDay!==dailyOffer().day){currentDay=dailyOffer().day;offerDialog.close();render();status.textContent='Пропозиція дня змінилася. Перегляньте нові умови.';}},30000);

let order=null,lastOrderStage=-1;
try{
 const saved=JSON.parse(read('iphone-select-demo-order'));
 if(saved&&Number.isFinite(saved.startedAt)&&saved.startedAt>0&&saved.startedAt<=Date.now()+60000&&typeof saved.text==='string'&&saved.text.length<15000)order=saved;
}catch{}
function renderOrder(){
 const panel=document.querySelector('#demo-delivery');panel.hidden=!order;
 if(!order)return;
 const stage=deliveryStage(order.startedAt);lastOrderStage=stage;
 document.querySelector('#delivery-status').textContent=`Статус: ${DELIVERY_STAGES[stage]}`;
 const timeline=document.querySelector('#delivery-timeline');timeline.replaceChildren();
 DELIVERY_STAGES.forEach((name,index)=>{
  const item=document.createElement('li'),label=document.createElement('strong'),time=document.createElement('span');
  label.textContent=name;item.className=index<stage?'completed':index===stage?'current':'pending';
  if(index===stage)item.setAttribute('aria-current','step');
  time.textContent=index<=stage?new Intl.DateTimeFormat('uk-UA',{timeZone:'Europe/Kyiv',hour:'2-digit',minute:'2-digit',second:'2-digit'}).format(order.startedAt+index*DELIVERY_STEP_MS):'Очікується';
  item.append(label,time);timeline.append(item);
 });
 document.querySelector('#delivery-receipt').textContent=order.text.split('\n')
  .filter(line=>!['Невикористана частина оцінки:','Пропозиція дня не поєднується','Це навчальна симуляція:','Усі ціни умовні'].some(prefix=>line.startsWith(prefix)))
  .map(line=>line.replace('Навчальне замовлення','Замовлення').replace('Навчальний обмін','Обмін')).join('\n');
}
document.querySelector('#delivery-reset').addEventListener('click',()=>{order=null;write('iphone-select-demo-order','null');renderOrder();});
renderOrder();
setInterval(()=>{if(order&&deliveryStage(order.startedAt)!==lastOrderStage)renderOrder();},1000);

if('IntersectionObserver' in window){new IntersectionObserver(entries=>{cartSectionVisible=entries[0].isIntersecting;const bar=document.querySelector('#shop-cart-bar');if(bar){bar.hidden=!cartCount(cart)||cartSectionVisible;syncCartBar();}},{threshold:0}).observe(document.querySelector('#cart'));}
