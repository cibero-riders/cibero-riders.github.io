const assert = require('node:assert/strict');
const model = require('../calendar-concept/payment-model.js');
const iso = d => d.toISOString().slice(0,10);
for (const [day,start,end] of [[11,1,7],[18,8,15],[25,16,22]]) {
  const event=model.events(model.date(2026,12,day)).find(e=>e.platform==='wolt'&&e.kind==='payment');
  assert.equal(iso(event.window.start),`2026-12-${String(start).padStart(2,'0')}`);
  assert.equal(iso(event.window.end),`2026-12-${String(end).padStart(2,'0')}`);
}
assert.equal(iso(model.fiscal(model.date(2028,2,29)).end),'2028-02-29');
assert.equal(iso(model.weekly(model.date(2026,12,31)).end),'2027-01-03');
assert.equal(iso(model.woltFriday(model.date(2027,1,15))),'2027-01-22','Payment must follow the completed fiscal period');
for (let t=Date.UTC(2025,0,1,12);t<Date.UTC(2029,0,1,12);t+=86400000) {
  const day=new Date(t);
  for (const p of ['bolt','glovo','wolt']) {
    const period=model.period(p,day);
    assert(period.start<=day && period.end>=day);
    assert(model.payment(p,period)>period.end);
    assert.equal(model.payment(p,period).getUTCDay(),5);
  }
  for (const e of model.events(day).filter(e=>e.kind==='payment')) assert(e.window.end<day);
}
assert(model.dayEvents(model.date(2026,12,13)).some(e=>e.platform==='glovo'&&e.kind==='reset-sunday'));
assert(model.dayEvents(model.date(2026,12,15)).some(e=>e.platform==='glovo'&&e.kind==='reset'));
assert(model.dayEvents(model.date(2027,1,7)).some(e=>e.platform==='wolt'&&e.kind==='end'));
console.log('PASS calendar: fiscal boundaries, leap/year transitions, 1461 days, payments strictly after periods and existing resets.');
