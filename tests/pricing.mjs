import assert from 'node:assert/strict';
import {calculateConfiguration,configurationForKey} from '../assets/js/pricing.mjs';
import {cleanCart,changeQuantity,cartTotal,receipt} from '../assets/js/cart-state.mjs';

const base=calculateConfiguration('iphone-16-pro');
assert.equal(base.price,49999);
assert.equal(base.key,'iphone-16-pro');
const selected=calculateConfiguration('iphone-16-pro',{storage:512,color:'White Titanium',accessory:'case'});
assert.equal(selected.price,61498);
assert.deepEqual(configurationForKey(selected.key),selected);
assert.equal(calculateConfiguration('iphone-16-pro-max',{storage:512,color:'White Titanium',accessory:'charger'}).price,67998);
for(const selection of [null,[],{storage:0},{storage:-1},{storage:NaN},{storage:Infinity},{storage:'512'},{storage:null},{color:'Burgundy'},{color:null},{accessory:'unknown'},{accessory:null}])assert.throws(()=>calculateConfiguration('iphone-16-pro',selection));
assert.throws(()=>calculateConfiguration('iphone-16-pro-max',{storage:128}));
for(const key of ['__proto__','unknown',selected.key+'|extra','iphone-16|512|%zz|case','iphone-16|0|Black|none'])assert.equal(configurationForKey(key),null);
let cart=changeQuantity({},base.key,1);
cart=changeQuantity(cart,selected.key,2);
assert.equal(Object.keys(cart).length,2);
assert.equal(cartTotal(cart),172995);
assert.deepEqual(cleanCart(JSON.parse(JSON.stringify(cart))),cart);
assert.ok(receipt(cart).includes('512 ГБ, White Titanium, Захисний чохол'));
assert.equal(Object.keys(changeQuantity(cart,selected.key,0)).length,1);
assert.equal(cartTotal({'iphone-16':2,[selected.key]:1}),135496);
console.log('PASS configuration pricing: memory, color, accessory, incompatible values, legacy cart and separate variants.');

const newest=calculateConfiguration("iphone-18-pro",{storage:2048,color:"Burgundy",accessory:"case"});
assert.equal(newest.price,98498);
assert.equal(configurationForKey(newest.key).price,newest.price);
