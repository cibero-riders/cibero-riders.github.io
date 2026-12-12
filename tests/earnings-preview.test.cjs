const assert = require('node:assert/strict');
const { calculate, fromGross } = require('../taxe-si-venituri-preview/earnings-model.js');
const cases = [
  [0, [0,0], [0,0], [0,0], [-450,-450]],
  [40, [1200,3200], [978,2608], [1080,2880], [630,2430]],
  [168, [5040,13440], [4107.6,10953.6], [4536,12096], [4086,11646]],
];
for (const [hours,gross,partnership,pfa,employment] of cases) {
  const data = calculate(hours);
  assert.deepEqual([data.min.gross,data.max.gross],gross);
  for (const [key,expected] of Object.entries({partnership,pfa,employment})) {
    assert.deepEqual([data.min[key].remaining,data.max[key].remaining],expected);
    for (const scenario of [data.min,data.max]) assert.equal(Math.round((scenario[key].remaining+scenario[key].deduction)*100),scenario.gross*100);
  }
}
assert.equal(calculate(1).min.partnership.remaining,24.45);
assert.equal(calculate(5).min.employment.remaining,-315);
assert.equal(calculate(-1).hours,0);
assert.equal(calculate(169).hours,168);
assert.equal(fromGross(2500).negotiable,false);
assert.equal(fromGross(2500.01).negotiable,true);
assert.equal(calculate(31).max.negotiable,false);
assert.equal(calculate(32).max.negotiable,true);
assert.equal(calculate(32).min.negotiable,false);
assert.equal(calculate(83).min.negotiable,false);
assert.equal(calculate(84).min.negotiable,true);
assert.equal(calculate(84).min.pfa.remaining,2268,'Negotiation must not change the standard 10% formula');
console.log('PASS earnings: 0/40/168h, fractional LEI, negative amounts, input limits, 2500 threshold and no negotiated rate applied.');
