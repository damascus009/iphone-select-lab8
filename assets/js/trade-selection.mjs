import {cleanTradeSelection} from './trade-exchange.mjs?v=trade-layout2';
const key='iphone-select-trade-selection-v1';
let fallback=null;
export function readTradeSelection(){
 try{return cleanTradeSelection(JSON.parse(localStorage.getItem(key)));}catch{return cleanTradeSelection(fallback);}
}
export function saveTradeSelection(value){
 const selection=cleanTradeSelection(value);
 fallback=selection;
 try{
  if(selection)localStorage.setItem(key,JSON.stringify({model:selection.model,storage:selection.storage,condition:selection.condition}));
  else localStorage.removeItem(key);
 }catch{}
 window.dispatchEvent(new CustomEvent('trade-selection-change'));
 return selection;
}
window.addEventListener('storage',event=>{
 if(event.key===key||event.key===null){fallback=null;window.dispatchEvent(new CustomEvent('trade-selection-change'));}
});
