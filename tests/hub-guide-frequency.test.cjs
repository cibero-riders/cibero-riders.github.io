const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const code = fs.readFileSync('hub-calendar-preview/support-guide.js', 'utf8');
function check(instant, saved, visited, expected) {
  const local = new Map(saved ? [['cibero-hub-guide-v1', JSON.stringify(saved)]] : []);
  const session = new Map(visited ? [['cibero-hub-guide-session-v1', 'seen']] : []);
  let shown = false;
  const storage = map => ({ getItem: key => map.get(key) || null, setItem: (key,value) => map.set(key,value) });
  class Clock extends Date { constructor(...args) { super(...(args.length ? args : [instant])); } }
  const context = { Date:Clock, Intl, localStorage:storage(local), sessionStorage:storage(session), document:{body:{insertAdjacentHTML(){shown=true;throw new Error('dialog boundary');}}} };
  try { vm.runInNewContext(code,context); } catch(error) { if(error.message!=='dialog boundary')throw error; }
  assert.equal(shown,expected);
}
check('2026-12-13T21:59:00Z',null,false,true);
check('2026-12-13T21:59:00Z',{day:'2026-12-13',confirmed:true},false,false);
// Bucharest midnight: a new tab may show the simplified notice; an existing tab cannot.
check('2026-12-13T22:01:00Z',{day:'2026-12-13',confirmed:true},false,true);
check('2026-12-13T22:01:00Z',{day:'2026-12-13',confirmed:true},true,false);
check('2026-07-01T21:01:00Z',{day:'2026-07-01',confirmed:true},false,true);
check('2026-07-01T21:01:00Z',{day:'2026-07-01',confirmed:true},true,false);
console.log('PASS hub guide: first visit, shared daily limit, existing tab across midnight, Bucharest winter/summer time.');
