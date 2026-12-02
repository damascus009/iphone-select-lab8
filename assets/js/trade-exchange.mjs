import {catalog} from './catalog-snapshot.mjs?v=config2';
import {estimateTradeIn} from './trade-in.mjs?v=20261129';
import {configurationForKey,configurationDescription,formatPrice,storageLabel} from './pricing.mjs?v=config2';

export const conditionLabels=Object.freeze({good:'Добрий',used:'Задовільний',repair:'Потребує ремонту'});
// Recalculate every stored estimate; never trust a price from browser storage.
export function cleanTradeSelection(value){
 if(!value||typeof value!=='object'||Array.isArray(value))return null;
 try{
  const {model,storage,condition}=value;
  const amount=estimateTradeIn(model,storage,condition);
  const product=catalog.products.find(p=>p.id===model);
  return {model,storage,condition,amount,name:product.name};
 }catch{return null;}
}
export const tradeDescription=trade=>`${trade.name}, ${storageLabel(trade.storage)}, стан: ${conditionLabels[trade.condition]}`;
export function exchangeQuote(cart,targetKey,selection){
 const trade=cleanTradeSelection(selection),target=configurationForKey(targetKey);
 if(!trade||!target||!cart||!Object.hasOwn(cart,targetKey)||!Number.isInteger(cart[targetKey])||cart[targetKey]<=0)return null;
 const credit=Math.min(trade.amount,target.price);
 return {trade,target,credit,due:target.price-credit,unused:trade.amount-credit};
}
export function exchangeReceipt(quote){
 return `Навчальний обмін — 1 пристрій на 1 товар\nОтримуєте: ${quote.target.name} (${configurationDescription(quote.target)})\nЦіна товару: ${formatPrice(quote.target.price)}\nПередаєте: ${tradeDescription(quote.trade)}\nОцінка вашого iPhone: ${formatPrice(quote.trade.amount)}\nЗараховано за обмін: ${formatPrice(quote.credit)}\nДоплата: ${formatPrice(quote.due)}\nНевикористана частина оцінки: ${formatPrice(quote.unused)} (не виплачується)\nПропозиція дня не поєднується з обміном. Решта кошика оформлюється окремо.\nЦе навчальна симуляція: реальна оплата, передача пристроїв і доставка не виконуються. Заявка нікуди не надсилається.`;
}
