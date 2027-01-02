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
  if (!nav) return;
  const menu = nav.querySelector('.nav-menu-toggle');
  const toggles = Array.from(nav.querySelectorAll('.ka-mega-toggle'));
  if (!menu || !toggles.length) return;
  const compact = matchMedia('(max-width: 1024px)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const expanded = button => button.getAttribute('aria-expanded') === 'true';
  const set = (button, open) => button.setAttribute('aria-expanded', String(open));
  let pinned = null, leaveTimer = null;
  const cancelLeave = () => { if (leaveTimer !== null) clearTimeout(leaveTimer); leaveTimer = null; };
  const closeGroups = except => {
    toggles.forEach(button => { if (button !== except) set(button, false); });
    if (pinned !== except) pinned = null;
  };
  function closeMenu() { cancelLeave(); closeGroups(); set(menu, false); }
  menu.addEventListener('click', () => expanded(menu) ? closeMenu() : set(menu, true));
  toggles.forEach(button => {
    const group = button.closest('.ka-mega-group');
    button.addEventListener('click', () => {
      cancelLeave();
      if (compact.matches || !finePointer.matches) {
        const open = !expanded(button); closeGroups(button); set(button, open); pinned = open ? button : null;
      } else if (pinned === button && expanded(button)) {
        set(button, false); pinned = null;
      } else {
        closeGroups(button); set(button, true); pinned = button;
      }
    });
    if (!group) return;
    group.addEventListener('pointerenter', event => {
      if (compact.matches || !finePointer.matches || event.pointerType !== 'mouse') return;
      cancelLeave(); closeGroups(button); set(button, true);
    });
    group.addEventListener('pointerleave', event => {
      if (compact.matches || !finePointer.matches || event.pointerType !== 'mouse' || pinned === button) return;
      cancelLeave(); leaveTimer = setTimeout(() => {
        if (pinned !== button && !group.contains(document.activeElement)) set(button, false);
        leaveTimer = null;
      }, 180);
    });
  });
  nav.querySelectorAll('.nav-links a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('click', event => { if (!nav.contains(event.target)) closeMenu(); });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    cancelLeave();
    const button = toggles.find(t => expanded(t));
    if (button) { set(button, false); pinned = null; button.focus(); event.preventDefault(); }
    else if (expanded(menu)) { closeMenu(); menu.focus(); event.preventDefault(); }
  });
  compact.addEventListener('change', closeMenu);
})();
