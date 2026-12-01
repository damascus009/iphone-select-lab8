import {formatPrice,cartTotal,cleanCart,changeQuantity,receipt} from './cart-state.mjs?v=config2';
import {calculateConfiguration,configurationForKey,configurationDescription} from './pricing.mjs?v=config2';
const key='iphone-select-cart-v1',list=document.querySelector('#cart-lines'),status=document.querySelector('#cart-status'),checkout=document.querySelector('#cart-checkout'),result=document.querySelector('#cart-receipt');
let cart={};
try{cart=cleanCart(JSON.parse(localStorage.getItem(key)));}catch{}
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
   const button=document.createElement('button');button.type='button';button.textContent=label;button.setAttribute('aria-label',`${label==='−'?'Зменшити кількість':label==='+'?'Збільшити кількість':'Видалити'} ${config.name}, ${description}`);button.disabled=label==='+'&&quantity===9;
   button.addEventListener('click',()=>update(id,next));row.append(button);
  }list.append(row);
 }
 document.querySelectorAll('#cart-count,[data-cart-count]').forEach(el=>el.textContent=String(total));checkout.disabled=!total;
 document.querySelector('#cart-total').textContent=`Разом: ${formatPrice(cartTotal(cart))}`;
 if(!total){const empty=document.createElement('li');empty.textContent='Кошик порожній. Оберіть модель у каталозі.';list.append(empty);}
}
function update(id,quantity){
 cart=changeQuantity(cart,id,quantity);if(result)result.hidden=true;render();
 try{localStorage.setItem(key,JSON.stringify(cart));status.textContent='Кошик збережено в цьому браузері.';}catch{status.textContent='Кошик доступний до закриття сторінки: сховище браузера недоступне.';}
}
export function addToCart(id,selection){
 let config;try{config=calculateConfiguration(id,selection);}catch{return;}
 update(config.key,(cart[config.key]||0)+1);
 status.textContent=(cart[config.key]===9?'Досягнуто ліміт 9 шт.: ':'Додано: ')+config.name+', '+configurationDescription(config);
}
document.querySelectorAll('[data-add-cart]').forEach(button=>button.addEventListener('click',()=>addToCart(button.closest('[data-product-id]').dataset.productId)));
checkout?.addEventListener('click',()=>{result.textContent=receipt(cart);result.hidden=false;result.focus();});
window.addEventListener('storage',event=>{if(event.key!==key)return;try{cart=cleanCart(JSON.parse(event.newValue));}catch{cart={};}if(result)result.hidden=true;render();});
render();
