(() => {
  const calculator = document.querySelector('[data-quick-earnings]');
  const hours = calculator.querySelector('input');
  const hoursValue = calculator.querySelector('[data-quick-hours]');
  const gross = calculator.querySelector('[data-quick-gross]');
  const remaining = calculator.querySelector('[data-quick-remaining]');

  function render() {
    const english = document.documentElement.lang === 'en';
    const format = new Intl.NumberFormat(english ? 'en-GB' : 'ro-RO', { maximumFractionDigits: 2 });
    const { min, max } = window.CiberoEarnings.calculate(hours.value);
    const interval = (low, high) => `${format.format(low)} — ${format.format(high)}`;
    hoursValue.textContent = `${hours.value} h`;
    hours.style.setProperty('--quick-progress', `${hours.value / Number(hours.max) * 100}%`);
    gross.textContent = interval(min.gross, max.gross);
    remaining.textContent = interval(min.pfa.remaining, max.pfa.remaining);
  }

  hours.addEventListener('input', render);
  document.addEventListener('cibero:language-change', render);
  render();
})();
