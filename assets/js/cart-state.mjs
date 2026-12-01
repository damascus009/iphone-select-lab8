import {catalog} from './catalog-snapshot.mjs?v=config2';
import {configurationForKey,configurationDescription,formatPrice} from './pricing.mjs?v=config2';
export {formatPrice} from './pricing.mjs?v=config2';
export const PRODUCTS = Object.freeze(Object.fromEntries(catalog.products.map(p=>[p.id,p.name])));
export const PRICES = Object.freeze(Object.fromEntries(catalog.products.map(p=>[p.id,p.price])));
export function cleanCart(value) {
 const result={};
 if(!value || typeof value!=='object' || Array.isArray(value))return result;
 for(const [id,quantity] of Object.entries(value))if(configurationForKey(id)&&Number.isInteger(quantity)&&quantity>0)result[id]=Math.min(9,quantity);
 return result;
}
export function changeQuantity(cart,id,quantity){
 const next=cleanCart(cart);
 if(!configurationForKey(id)||!Number.isInteger(quantity))return next;
 if(quantity<=0)delete next[id];else next[id]=Math.min(9,quantity);
 return next;
}
export function receipt(cart){
 const items=Object.entries(cleanCart(cart)).map(([id,quantity])=>{const config=configurationForKey(id);return `${config.name} × ${quantity} (${configurationDescription(config)}) — ${formatPrice(config.price)} за шт.; сума: ${formatPrice(config.price*quantity)}`;});
 return items.length?`Навчальне замовлення\n${items.join('\n')}\nРазом: ${formatPrice(cartTotal(cart))}\nУсі ціни умовні та призначені для навчання. Оплата та доставка не виконуються. Замовлення нікуди не надсилається.`:'';
}
export function cartTotal(cart){
 return Object.entries(cleanCart(cart)).reduce((sum,[id,quantity])=>sum+configurationForKey(id).price*quantity,0);
}
