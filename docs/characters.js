(() => {
  const dialog = document.getElementById('character-dialog');
  const body = dialog.querySelector('.character-dialog-body');
  const close = dialog.querySelector('.character-dialog-close');
  let trigger;
  let pageOverflow;

  document.querySelectorAll('[data-character]').forEach(button => {
    button.addEventListener('click', () => {
      const template = document.getElementById('character-' + button.dataset.character);
      body.replaceChildren(template.content.cloneNode(true));
      trigger = button;
      pageOverflow = document.body.style.overflow;
      dialog.showModal();
      document.body.style.overflow = 'hidden';
      dialog.scrollTop = 0;
    });
  });

  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.body.style.overflow = pageOverflow;
    trigger.focus({preventScroll: true});
  });
})();

(() => {
  const nav = document.querySelector('.primary-nav');
  const menu = nav.querySelector('.nav-menu-toggle');
  const toggles = Array.from(nav.querySelectorAll('.ka-mega-toggle'));
  const compact = matchMedia('(max-width: 1024px)');
  const expanded = button => button.getAttribute('aria-expanded') === 'true';
  const set = (button, open) => button.setAttribute('aria-expanded', String(open));
  const closeGroups = except => toggles.forEach(button => { if (button !== except) set(button, false); });
  function closeMenu() { closeGroups(); set(menu, false); }
  menu.addEventListener('click', () => expanded(menu) ? closeMenu() : set(menu, true));
  toggles.forEach(button => button.addEventListener('click', () => {
    const open = !expanded(button);
    closeGroups(button); set(button, open);
  }));
  nav.querySelectorAll('.nav-links a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('click', event => { if (!nav.contains(event.target)) closeMenu(); });
  nav.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const button = toggles.find(t => expanded(t));
    if (button) { set(button, false); button.focus(); event.preventDefault(); }
    else if (expanded(menu)) { closeMenu(); menu.focus(); event.preventDefault(); }
  });
  compact.addEventListener('change', closeMenu);
})();
