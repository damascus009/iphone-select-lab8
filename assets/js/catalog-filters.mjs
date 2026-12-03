export function catalogPriceBounds(products){return {min:Math.min(...products.map(p=>p.price)),max:Math.max(...products.map(p=>p.price))};}
export function normalizePriceRange(min,max,bounds){
 const clean=(value,fallback)=>value===''||value==null||!Number.isFinite(Number(value))?fallback:Math.max(bounds.min,Math.min(bounds.max,Math.round(Number(value))));
 const a=clean(min,bounds.min),b=clean(max,bounds.max);return [Math.min(a,b),Math.max(a,b)];
}
export function selectCatalogProducts(products,{query='',generation='',series='',min,max,sort='default'}={}){
 const [low,high]=normalizePriceRange(min,max,catalogPriceBounds(products));
 const words=String(query).toLocaleLowerCase('uk').trim().split(/\s+/).filter(Boolean);
 const matches=products.filter(p=>{
  const family=p.id.endsWith('-pro-max')?'pro-max':p.id.endsWith('-pro')?'pro':p.id.endsWith('-plus')?'plus':'base';
  return words.every(word=>p.name.toLocaleLowerCase('uk').includes(word))&&(!generation||p.id.split('-')[1]===generation)&&(!series||series===family)&&p.price>=low&&p.price<=high;
 });
 if(sort==='price-asc')matches.sort((a,b)=>a.price-b.price);
 if(sort==='price-desc')matches.sort((a,b)=>b.price-a.price);
 return matches;
}
