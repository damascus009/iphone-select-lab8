import {catalog} from './catalog-snapshot.mjs?v=config2';
import {configurationForKey,configurationDescription,formatPrice} from './pricing.mjs?v=config2';
export {formatPrice} from './pricing.mjs?v=config2';
export const PRODUCTS = Object.freeze(Object.fromEntries(catalog.products.map(p=>[p.id,p.name])));
export const PRICES = Object.freeze(Object.fromEntries(catalog.products.map(p=>[p.id,p.price])));
export const CART_LIMITS=Object.freeze({lines:5,perLine:3,total:10});
export const cartCount=cart=>Object.values(cart).reduce((sum,n)=>sum+n,0);
export function cleanCart(value) {
 const result={};
 if(!value || typeof value!=='object' || Array.isArray(value))return result;
 for(const [id,quantity] of Object.entries(value)){
  if(Object.keys(result).length>=CART_LIMITS.lines||cartCount(result)>=CART_LIMITS.total)break;
  if(configurationForKey(id)&&Number.isInteger(quantity)&&quantity>0)result[id]=Math.min(CART_LIMITS.perLine,quantity,CART_LIMITS.total-cartCount(result));
 }
 return result;
}
export function changeQuantity(cart,id,quantity){
 const next=cleanCart(cart);
 if(!configurationForKey(id)||!Number.isInteger(quantity))return next;
 if(quantity<=0)delete next[id];
 else if(!cartLimitMessage(next,id,quantity))next[id]=quantity;
 return next;
}
export function cartLimitMessage(cart,id,quantity){
 if(quantity<=0)return '';
 if(quantity>CART_LIMITS.perLine)return 'Для однієї конфігурації дозволено максимум 3 одиниці.';
 if(!Object.hasOwn(cart,id)&&Object.keys(cart).length>=CART_LIMITS.lines)return 'У кошику може бути максимум 5 різних конфігурацій. Видаліть одну, щоб додати іншу.';
 if(cartCount(cart)-(cart[id]||0)+quantity>CART_LIMITS.total)return 'У кошику може бути максимум 10 товарів загалом.';
 return '';
}
export function receipt(cart,discount=0){
 const subtotal=cartTotal(cart);discount=Number.isSafeInteger(discount)&&discount>=0?Math.min(discount,subtotal):0;
 const items=Object.entries(cleanCart(cart)).map(([id,quantity])=>{const config=configurationForKey(id);return `${config.name} × ${quantity} (${configurationDescription(config)}) — ${formatPrice(config.price)} за шт.; сума: ${formatPrice(config.price*quantity)}`;});
 return items.length?`Навчальне замовлення\n${items.join('\n')}\nСума товарів: ${formatPrice(subtotal)}\nЗнижка: ${formatPrice(discount)}\nРазом: ${formatPrice(subtotal-discount)}\nУсі ціни умовні та призначені для навчання. Оплата та доставка не виконуються. Замовлення нікуди не надсилається.`:'';
}
export function cartTotal(cart){
 return Object.entries(cleanCart(cart)).reduce((sum,[id,quantity])=>sum+configurationForKey(id).price*quantity,0);
}
