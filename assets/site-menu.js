(() => {
  const toggle = document.querySelector('.site-menu-toggle');
  const navigation = document.getElementById('site-nav');
  if (!toggle || !navigation) return;

  const header = toggle.closest('.site-header');
  toggle.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!expanded));
  });

  header.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || toggle.getAttribute('aria-expanded') !== 'true' || !toggle.getClientRects().length) return;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.focus();
  });

  header.classList.add('site-header--disclosure');
})();
