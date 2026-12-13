(() => {
  const toggle = document.querySelector('.site-menu-toggle');
  const navigation = document.getElementById('site-nav');
  if (!toggle || !navigation) return;
  const header = toggle.closest('.site-header');
  const mobile = window.matchMedia('(max-width: 960px)');
  const expanded = () => toggle.getAttribute('aria-expanded') === 'true';
  const close = () => toggle.setAttribute('aria-expanded', 'false');
  toggle.addEventListener('click', () => toggle.setAttribute('aria-expanded', String(!expanded())));
  header.addEventListener('click', event => {
    if (event.target.closest('a')) close();
  });
  const dismiss = event => {
    if (expanded() && !header.contains(event.target)) close();
  };
  document.addEventListener('pointerdown', dismiss);
  document.addEventListener('focusin', dismiss);
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !expanded() || !mobile.matches) return;
    close();
    toggle.focus();
  });
  mobile.addEventListener('change', () => { if (!mobile.matches) close(); });
  window.addEventListener('pageshow', event => { if (event.persisted) close(); });
  header.classList.add('site-header--disclosure');
})();
