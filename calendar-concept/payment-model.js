/* Date-only UTC calculations; no DOM, theme or presentation dependencies. */
(function (root) {
  'use strict';
  const DAY = 86400000;
  const date = (year, month, day) => new Date(Date.UTC(year, month - 1, day, 12));
  const add = (value, days) => new Date(value.getTime() + days * DAY);
  const parts = value => ({ year: value.getUTCFullYear(), month: value.getUTCMonth() + 1, day: value.getUTCDate() });
  const same = (a, b) => a.getTime() === b.getTime();
  const lastDay = (year, month) => new Date(Date.UTC(year, month, 0)).getUTCDate();
  const fiscal = value => {
    const { year, month, day } = parts(value);
    const first = day <= 7 ? 1 : day <= 15 ? 8 : day <= 22 ? 16 : 23;
    const end = first === 1 ? 7 : first === 8 ? 15 : first === 16 ? 22 : lastDay(year, month);
    return { start: date(year, month, first), end: date(year, month, end) };
  };
  const weekly = value => {
    const start = add(value, -((value.getUTCDay() + 6) % 7));
    return { start, end: add(start, 6) };
  };
  const woltFriday = end => {
    let distance = (5 - end.getUTCDay() + 7) % 7;
    if (!distance) distance = 7;
    return add(end, distance);
  };
  const period = (platform, value) => platform === 'wolt' ? fiscal(value) : weekly(value);
  const payment = (platform, window) => platform === 'wolt' ? woltFriday(window.end) : add(window.start, 11);
  const reset = (platform, window) => platform === 'glovo' ? add(window.end, 2) : window.end;
  const time = platform => platform === 'glovo' ? '14:00' : '23:59';
  const todayBucharest = () => {
    const list = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Bucharest', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
    const get = type => Number(list.find(item => item.type === type).value);
    return date(get('year'), get('month'), get('day'));
  };
  const events = value => {
    const result = [];
    for (const platform of ['bolt', 'glovo', 'wolt']) {
      // Check periods around this day: a payment can follow its earning period by up to 12 days.
      const candidates = [value, add(value, -7), add(value, -14), add(value, -21)];
      const windows = candidates.map(candidate => period(platform, candidate));
      const seen = new Set();
      for (const window of windows) {
        const key = window.start.getTime();
        if (seen.has(key)) continue;
        seen.add(key);
        if (same(reset(platform, window), value)) result.push({ platform, kind: 'reset', window });
        if (same(payment(platform, window), value)) result.push({ platform, kind: 'payment', window });
      }
    }
    if (value.getUTCDay() === 0) result.push({platform:'glovo',kind:'reset-sunday',window:weekly(value)});
    return result;
  };

  const dayEvents = value => {
    const result = events(value);
    for (const platform of ['bolt', 'glovo', 'wolt']) {
      const window = period(platform, value);
      if (same(window.start, value)) result.push({platform, kind:'start', window});
      if (same(window.end, value)) result.push({platform, kind:'end', window});
    }
    return result;
  };
  const api = { date, add, parts, same, lastDay, fiscal, weekly, woltFriday, period, payment, reset, time, todayBucharest, events, dayEvents };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CiberoPaymentModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
