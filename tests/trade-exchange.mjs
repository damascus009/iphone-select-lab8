import assert from 'node:assert/strict';
import {cleanTradeSelection,exchangeQuote,exchangeReceipt} from '../assets/js/trade-exchange.mjs';
import {calculateConfiguration} from '../assets/js/pricing.mjs';
const selection={model:'iphone-16-pro-max',storage:256,condition:'used'};
const target=calculateConfiguration('iphone-15',{storage:256,color:'Yellow',accessory:'magsafe'});
const cart={[target.key]:2,'iphone-14':1};
const quote=exchangeQuote(cart,target.key,selection);
assert.equal(target.price,39998);assert.equal(quote.trade.amount,14025);
assert.equal(quote.due,25973);assert.equal(quote.credit,14025);
assert.equal(cart[target.key],2); // A quote never changes the cart.
assert.equal(exchangeQuote(cart,'iphone-16',selection),null);
assert.equal(exchangeQuote({},target.key,selection),null);
assert.equal(exchangeQuote({[target.key]:0},target.key,selection),null);
assert.equal(exchangeQuote({[target.key]:-1},target.key,selection),null);
assert.equal(exchangeQuote({[target.key]:1.5},target.key,selection),null);
assert.equal(exchangeQuote(cart,target.key,null),null);
for(const value of [null,[],{},'iphone-16',{...selection,model:'bad'},{...selection,condition:[]},{...selection,storage:'256'},{...selection,storage:Infinity},{...selection,storage:-256}])assert.equal(cleanTradeSelection(value),null);
assert.equal(cleanTradeSelection({...selection,amount:999999999}).amount,14025);
const noExtra=exchangeQuote({'iphone-14':1},'iphone-14',{model:'iphone-16-pro-max',storage:1024,condition:'good'});
assert.equal(noExtra.due,2899);assert.equal(noExtra.unused,0);
// Even if catalog rules change, excess credit must never become a cash payout.
import {catalog} from '../assets/js/catalog-snapshot.mjs?v=perf-format2';
const old=catalog.products.find(p=>p.id==='iphone-16-pro-max'),base=old.tradeBase;
try{old.tradeBase=100000;const capped=exchangeQuote({'iphone-14':1},'iphone-14',selection);assert.equal(capped.due,0);assert.equal(capped.credit,24999);assert.ok(capped.unused>0);}finally{old.tradeBase=base;}
const receipt=exchangeReceipt(quote);
assert.match(receipt,/25\s?973/);assert.match(receipt,/14\s?025/);assert.match(receipt,/1 пристрій на 1 товар/);assert.match(receipt,/Yellow/);
console.log('PASS trade exchange: configured price, recalculated valuation, difference, selected cart unit, invalid inputs, tampered storage, zero floor and receipt.');
