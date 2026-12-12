/* Demonstration formulas supplied by CibeRO; not production financial configuration. */
(function (root) {
  'use strict';
  const money = n => Math.round((n + Number.EPSILON) * 100) / 100;
  function fromGross(gross) {
    return {
      gross,
      partnership: { remaining: money(gross * 0.815), deduction: money(gross * 0.185) },
      pfa: { remaining: money(gross * 0.90), deduction: money(gross * 0.10) },
      employment: { remaining: money(gross * 0.90 - 450), deduction: money(gross * 0.10 + 450) },
      negotiable: gross > 2500,
    };
  }
  function calculate(hours) {
    const h = Math.max(0, Math.min(168, Math.round(Number(hours) || 0)));
    return { hours: h, min: fromGross(h * 30), max: fromGross(h * 80) };
  }
  const api = { calculate, fromGross };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CiberoEarnings = api;
})(typeof window !== 'undefined' ? window : globalThis);
