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
    button.textContent = dark ? '☀' : '☾';
    button.setAttribute('aria-pressed', String(dark));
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
    button.setAttribute('aria-label', 'Modo escuro');
    button.addEventListener('click', () => {
      choice = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(key, choice); } catch {}
      apply();
    });
    bar.append(button);
    apply();
  });
})();
