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
  const characters = nav.querySelector('.character-navigation');
  const charactersToggle = characters.querySelector('.nav-dropdown-toggle');
  const compact = matchMedia('(max-width: 1024px)');
  function isExpanded(button) {
    return button.getAttribute('aria-expanded') === 'true';
  }

  function setExpanded(button, expanded) {
    button.setAttribute('aria-expanded', String(expanded));
  }

  function closeMenu() {
    setExpanded(charactersToggle, false);
    setExpanded(menu, false);
  }

  menu.addEventListener('click', () => {
    if (isExpanded(menu)) closeMenu();
    else setExpanded(menu, true);
  });

  charactersToggle.addEventListener('click', () => setExpanded(charactersToggle, !isExpanded(charactersToggle)));
  nav.querySelectorAll('.nav-links a').forEach(link => link.addEventListener('click', closeMenu));

  document.addEventListener('click', event => {
    if (!characters.contains(event.target)) setExpanded(charactersToggle, false);
    if (!nav.contains(event.target)) closeMenu();
  });

  nav.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (characters.contains(event.target) && isExpanded(charactersToggle)) {
      setExpanded(charactersToggle, false);
      charactersToggle.focus();
    } else if (isExpanded(menu)) {
      closeMenu();
      menu.focus();
    }
  });

  compact.addEventListener('change', closeMenu);
})();
