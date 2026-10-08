import assert from 'node:assert/strict';
import {createGame,advanceDays} from '../src/engine.js';
import {daysBetween} from '../src/random.js';
import {validateState,encodeSave,decodeSave} from '../src/save.js';
const years=Number(process.argv[2]||30);
assert.ok(Number.isInteger(years)&&years>=1&&years<=100,'Use a year count between 1 and 100');
const s=createGame('long-save'),start=performance.now();
for(let i=0;i<years;i++) {
  advanceDays(s,daysBetween(s.date,`${2027+i}-04-01`),{autoMatches:true,stopMilestones:false});
  validateState(s);
  assert.ok(s.schools.every(t=>t.roster.length>=12));
}
const save=encodeSave(s);assert.deepEqual(decodeSave(save),s);
console.log(JSON.stringify({years,date:s.date,alumni:s.alumni.length,matches:s.results.length,saveBytes:Buffer.byteLength(save),seconds:+((performance.now()-start)/1000).toFixed(2)},null,2));
