(() => {
  const header = document.querySelector('.global-header, .subfleet-header');
  if (!header) return;
  header.classList.add('winter-header');
  const status = document.createElement('a');
  status.className = 'national-status';
  status.href = '/orase/';
  status.innerHTML = '<i aria-hidden="true"></i><span lang="ro">Activ în toată țara</span><span lang="en">Active nationwide</span>';
  header.insertAdjacentElement('afterend', status);
})();
