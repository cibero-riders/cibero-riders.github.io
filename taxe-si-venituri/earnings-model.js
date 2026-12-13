/* Demonstration formulas supplied by CibeRO; not production financial configuration. */
(function (root) {
  'use strict';
  const weeklyFixedCost = 450;
  const weeksPerYear = 52;
  const money = n => Math.round((n + Number.EPSILON) * 100) / 100;
  function fromGross(gross, weeks = 1) {
    const fixedCost = money(weeklyFixedCost * weeks);
    return {
      gross: money(gross),
      partnership: { remaining: money(gross * 0.815), deduction: money(gross * 0.185) },
      pfa: { remaining: money(gross * 0.90), deduction: money(gross * 0.10) },
      employment: { remaining: money(gross * 0.90 - fixedCost), deduction: money(gross * 0.10 + fixedCost) },
      negotiable: gross > 2500 * weeks,
    };
  }
  function calculate(hours, period = 'week') {
    const h = Math.max(0, Math.min(168, Math.round(Number(hours) || 0)));
    const weeks = period === 'year' ? weeksPerYear : period === 'month' ? weeksPerYear / 12 : 1;
    return {
      hours: h,
      weeks,
      fixedCost: money(weeklyFixedCost * weeks),
      min: fromGross(h * 30 * weeks, weeks),
      max: fromGross(h * 80 * weeks, weeks),
    };
  }
  const api = { calculate, fromGross };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CiberoEarnings = api;
})(typeof window !== 'undefined' ? window : globalThis);
