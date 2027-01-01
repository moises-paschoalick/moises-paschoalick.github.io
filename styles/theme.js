(() => {
  const key = 'paschoalick-theme';
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  let choice;
  try { choice = localStorage.getItem(key); } catch {}
  const root = document.documentElement;
  function apply() {
    const dark = choice === 'dark' || (choice !== 'light' && system.matches);
    root.dataset.theme = dark ? 'dark' : 'light';
    const button = document.querySelector('[data-theme-toggle]');
    if (!button) return;
    button.setAttribute('aria-checked', String(dark));
  }
  apply();
  system.addEventListener('change', apply);
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) {
      choice = event.newValue;
      apply();
    }
  });
  document.addEventListener('DOMContentLoaded', () => {
    const bar = document.querySelector('.bar-inner');
    if (!bar) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.themeToggle = '';
    button.setAttribute('role', 'switch');
    button.setAttribute('aria-label', 'Modo escuro');
    button.addEventListener('click', () => {
      choice = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(key, choice); } catch {}
      apply();
    });
    const nav = bar.querySelector('nav');
    if (nav) {
      const menu = document.createElement('button');
      nav.id ||= 'site-nav';
      menu.type = 'button';
      menu.className = 'menu-toggle';
      menu.textContent = '☰';
      menu.setAttribute('aria-label', 'Menu');
      menu.setAttribute('aria-controls', nav.id);
      const setMenu = open => {
        nav.classList.toggle('open', open);
        menu.setAttribute('aria-expanded', String(open));
      };
      setMenu(false);
      menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
      document.addEventListener('click', event => {
        if (!bar.contains(event.target)) setMenu(false);
      });
      document.addEventListener('keydown', event => {
        if (event.key !== 'Escape' || !nav.classList.contains('open')) return;
        setMenu(false);
        menu.focus();
      });
      bar.append(menu);
    }
    bar.append(button);
    apply();
  });
})();
