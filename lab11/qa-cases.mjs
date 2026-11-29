import { estimateTradeIn } from '../assets/js/trade-in.mjs?v=20261129';
import { catalog } from '../assets/js/catalog-snapshot.mjs';
export const cases = [
  ['HP1','iPhone 16 / 128 / good',['iphone-16',128,'good'],11000],
  ['HP2','iPhone 16 / 256 / used',['iphone-16',256,'used'],9075],
  ['HP3','iPhone 16 Pro Max / 1024 / repair',['iphone-16-pro-max',1024,'repair'],9945],
  ['HP4','iPhone 14 / 512 / good',['iphone-14',512,'good'],9000],
  ['E01','Порожня модель',['',128,'good'],'reject'],
  ['E02','Невідома модель',['unknown',128,'good'],'reject'],
  ['E03','Порожня пам’ять',['iphone-16','', 'good'],'reject'],
  ['E04','Від’ємна пам’ять',['iphone-16',-128,'good'],'reject'],
  ['E05','Нуль',['iphone-16',0,'good'],'reject'],
  ['E06','NaN',['iphone-16',NaN,'good'],'reject'],
  ['E07','Infinity',['iphone-16',Infinity,'good'],'reject'],
  ['E08','Надвелике число',['iphone-16',1e308,'good'],'reject'],
  ['E09','Рядок замість числа',['iphone-16','256','good'],'reject'],
  ['E10','Дробова пам’ять',['iphone-16',256.5,'good'],'reject'],
  ['E11','null замість пам’яті',['iphone-16',null,'good'],'reject'],
  ['E12','undefined замість моделі',[undefined,128,'good'],'reject'],
  ['E13','Несумісні 128 ГБ для Pro Max',['iphone-16-pro-max',128,'good'],'reject'],
  ['E14','Порожній стан',['iphone-16',128,''],'reject'],
  ['E15','Спроба доступу до прототипу',['iphone-16',128,'__proto__'],'reject'],
  ['E16','Масив замість стану',['iphone-16',128,['good']],'reject'],
  ['E17','Об’єкт замість стану',['iphone-16',128,{toString:()=> 'good'}],'reject'],
  ['E18','HTML замість моделі',['<img src=x onerror=alert(1)>',128,'good'],'reject'],
];
export function runCases() {
  const results=cases.map(([id,label,input,expected])=>{
    try { const value=estimateTradeIn(...input);return {id,label,expected:String(expected),actual:String(value),pass:value===expected}; }
    catch(error){return {id,label,expected:String(expected),actual:error.name+': '+error.message,pass:expected==='reject'&&(error instanceof RangeError||error instanceof TypeError)};}
  });
  const values=Array.from({length:50},()=>estimateTradeIn('iphone-16',256,'used'));
  results.push({id:'S01',label:'50 повторних викликів',expected:'50 × 9075',actual:values.length+' × '+values[0],pass:values.every(x=>x===9075)});
  const product=catalog.products[0],original=product.tradeBase;
  try {product.tradeBase=Infinity;let rejected=false;try{estimateTradeIn(product.id,128,'good')}catch(e){rejected=e instanceof RangeError}results.push({id:'E19',label:'Пошкоджена база Infinity',expected:'reject',actual:rejected?'RangeError':'not rejected',pass:rejected});}
  finally{product.tradeBase=original}
  return results;
}
