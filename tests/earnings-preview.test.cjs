const assert = require('node:assert/strict');
const { calculate, fromGross } = require('../taxe-si-venituri/earnings-model.js');
const cases = [
  [0, [0,0], [0,0], [0,0], [-450,-450]],
  [40, [1200,3200], [978,2608], [1080,2880], [630,2430]],
  [168, [5040,13440], [4107.6,10953.6], [4536,12096], [4086,11646]],
];
for (const [hours,gross,partnership,pfa,employment] of cases) {
  const data = calculate(hours);
  const annual = calculate(hours, 'year');
  assert.equal(annual.weeks, 52);
  assert.equal(annual.fixedCost, 23400);
  assert.deepEqual([data.min.gross,data.max.gross],gross);
  assert.deepEqual([annual.min.gross, annual.max.gross], gross.map(value => value * 52));
  for (const [key,expected] of Object.entries({partnership,pfa,employment})) {
    assert.deepEqual([data.min[key].remaining,data.max[key].remaining],expected);
    for (const scenario of [data.min,data.max]) assert.equal(Math.round((scenario[key].remaining+scenario[key].deduction)*100),scenario.gross*100);
    for (const scenario of ['min', 'max']) {
      for (const field of ['remaining', 'deduction']) {
        assert.equal(Math.round(annual[scenario][key][field] * 100), Math.round(data[scenario][key][field] * 5200));
      }
    }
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
const monthly = calculate(40, 'month');
assert.equal(monthly.fixedCost, 1950);
assert.deepEqual([monthly.min.gross, monthly.max.gross], [5200, 13866.67]);
assert.deepEqual([monthly.min.partnership.remaining, monthly.max.partnership.remaining], [4238, 11301.33]);
assert.deepEqual([monthly.min.pfa.remaining, monthly.max.pfa.remaining], [4680, 12480]);
assert.deepEqual([monthly.min.employment.remaining, monthly.max.employment.remaining], [2730, 10530]);
assert.equal(calculate(0, 'month').min.employment.remaining, -1950);
assert.equal(calculate(168, 'month').max.gross, 58240);
for (const hours of [31, 32, 83, 84]) {
  const weekly = calculate(hours);
  for (const period of ['month', 'year']) {
    const estimate = calculate(hours, period);
    assert.equal(estimate.min.negotiable, weekly.min.negotiable);
    assert.equal(estimate.max.negotiable, weekly.max.negotiable);
  }
}
console.log('PASS earnings: weekly, monthly and annual estimates at 0/40/168h, negative amounts, input limits and weekly negotiation threshold.');
