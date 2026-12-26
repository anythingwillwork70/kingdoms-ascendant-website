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
  const navigation = document.querySelector('.character-navigation');
  const toggle = navigation.querySelector('.nav-dropdown-toggle');

  function setExpanded(expanded) {
    toggle.setAttribute('aria-expanded', String(expanded));
  }

  toggle.addEventListener('click', () => setExpanded(toggle.getAttribute('aria-expanded') !== 'true'));
  navigation.querySelectorAll('.nav-dropdown-item').forEach(item => {
    item.addEventListener('click', () => {
      setExpanded(false);
      const headingId = {'dd-classes': 'classes-heading', 'dd-races': 'races-section', 'dd-factions': 'factions-section'}[item.id];
      const heading = document.getElementById(headingId);
      heading.tabIndex = -1;
      heading.focus({preventScroll: true});
    });
  });
  document.addEventListener('click', event => {
    if (!navigation.contains(event.target)) setExpanded(false);
  });
  navigation.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      setExpanded(false);
      toggle.focus();
    }
  });
})();
