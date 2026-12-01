import {catalog} from './catalog-snapshot.mjs?v=prices1';
export const PRODUCTS = Object.freeze(Object.fromEntries(catalog.products.map(p=>[p.id,p.name])));
export const PRICES = Object.freeze(Object.fromEntries(catalog.products.map(p=>[p.id,p.price])));
export const formatPrice = value => new Intl.NumberFormat('uk-UA', {style:'currency',currency:'UAH',maximumFractionDigits:0}).format(value);
export function cleanCart(value) {
 const result={};
 if(!value || typeof value!=='object' || Array.isArray(value))return result;
 for(const id of Object.keys(PRODUCTS))if(Number.isInteger(value[id])&&value[id]>0)result[id]=Math.min(9,value[id]);
 return result;
}
export function changeQuantity(cart,id,quantity){
 const next=cleanCart(cart);
 if(!Object.hasOwn(PRODUCTS,id)||!Number.isInteger(quantity))return next;
 if(quantity<=0)delete next[id];else next[id]=Math.min(9,quantity);
 return next;
}
export function receipt(cart){
 const items=Object.entries(cleanCart(cart)).map(([id,quantity])=>`${PRODUCTS[id]} × ${quantity} — ${formatPrice(PRICES[id])} за шт.; сума: ${formatPrice(PRICES[id]*quantity)}`);
 return items.length?`Навчальне замовлення\n${items.join('\n')}\nРазом: ${formatPrice(cartTotal(cart))}\nУсі ціни умовні та призначені для навчання. Оплата та доставка не виконуються. Замовлення нікуди не надсилається.`:'';
}
export function cartTotal(cart){
 return Object.entries(cleanCart(cart)).reduce((sum,[id,quantity])=>sum+PRICES[id]*quantity,0);
}
