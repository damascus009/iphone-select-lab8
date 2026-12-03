import {configurationForKey} from './pricing.mjs?v=perf-format3';
import {cartTotal,cleanCart} from './cart-state.mjs?v=perf-format3';

export const OFFERS=Object.freeze([
 {id:'gift',title:'Подарунковий сертифікат',description:'Мінус 1 000 грн від суми кошика.',label:'Сертифікат 1 000 грн'},
 {id:'percent',title:'День вигідного вибору',description:'Знижка 5% на кошик, максимум 3 000 грн.',label:'Знижка 5% (до 3 000 грн)'},
 {id:'accessory',title:'День аксесуарів',description:'Знижка 50% на аксесуари в конфігураціях, максимум 2 000 грн. Без аксесуарів знижка становить 0 грн.',label:'−50% на аксесуари (до 2 000 грн)'}
]);
let kyivDayFormatter;
const dayFormatter=()=>kyivDayFormatter??=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Kyiv',year:'numeric',month:'2-digit',day:'2-digit'});
export function dailyOffer(now=new Date()){
 const parts=dayFormatter().formatToParts(now);
 const get=type=>parts.find(p=>p.type===type).value;
 const day=`${get('year')}-${get('month')}-${get('day')}`;
 const index=((Math.floor(Date.parse(day+'T00:00:00Z')/86400000)%3)+3)%3;
 return {...OFFERS[index],day};
}
export function offerTotals(cart,appliedDay,now=new Date()){
 const offer=dailyOffer(now),subtotal=cartTotal(cart);let discount=0;
 if(appliedDay===offer.day&&subtotal){
  if(offer.id==='gift')discount=1000;
  if(offer.id==='percent')discount=Math.min(3000,Math.round(subtotal*.05));
  if(offer.id==='accessory')discount=Math.min(2000,Math.round(Object.entries(cleanCart(cart)).reduce((sum,[key,n])=>sum+configurationForKey(key).accessoryExtra*n,0)*.5));
 }
 discount=Math.min(subtotal,discount);
 return {offer,subtotal,discount,total:subtotal-discount};
}
export const DELIVERY_STAGES=['Оформлено','Комплектується','Відправлено','Доставляється','Доставлено','Отримано'];
export const DELIVERY_STEP_MS=15000;
export function deliveryStage(startedAt,now=Date.now()){
 if(!Number.isFinite(startedAt)||!Number.isFinite(now))return 0;
 return Math.max(0,Math.min(DELIVERY_STAGES.length-1,Math.floor((now-startedAt)/DELIVERY_STEP_MS)));
}
