(() => {
  const calculator = document.querySelector('[data-quick-earnings]');
  const hours = calculator.querySelector('input');
  const hoursValue = calculator.querySelector('[data-quick-hours]');
  const gross = calculator.querySelector('[data-quick-gross]');
  const remaining = calculator.querySelector('[data-quick-remaining]');
  const fee = calculator.querySelector('[data-quick-fee]');
  const methods = [...calculator.querySelectorAll('button[data-method]')];
  let method = 'pfa';

  function render() {
    const english = document.documentElement.lang === 'en';
    const format = new Intl.NumberFormat(english ? 'en-GB' : 'ro-RO', { maximumFractionDigits: 2 });
    const { min, max, fixedCost } = window.CiberoEarnings.calculate(hours.value);
    const interval = (low, high) => `${format.format(low)} — ${format.format(high)}`;
    hoursValue.textContent = `${hours.value} h`;
    hours.style.setProperty('--quick-progress', `${hours.value / Number(hours.max) * 100}%`);
    gross.textContent = interval(min.gross, max.gross);
    remaining.textContent = interval(min[method].remaining, max[method].remaining);
    fee.textContent = {
      pfa: '10%',
      partnership: `${format.format(18.5)}%`,
      employment: `${format.format(fixedCost)} LEI + 10%`,
    }[method];
    methods.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.method === method)));
  }

  methods.forEach(button => button.addEventListener('click', () => {
    method = button.dataset.method;
    render();
  }));
  hours.addEventListener('input', render);
  document.addEventListener('cibero:language-change', render);
  render();
})();
