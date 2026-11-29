import assert from 'node:assert/strict';
import { runCases } from '../lab11/qa-cases.mjs';
const results=runCases();
for(const result of results)assert.ok(result.pass,JSON.stringify(result));
console.log(JSON.stringify({date:'2026-11-29',total:results.length,passed:results.filter(x=>x.pass).length,results},null,2));
