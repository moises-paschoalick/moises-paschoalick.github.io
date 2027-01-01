(() => {
  const header = document.querySelector('.home-header');
  const menu = header.querySelector('.menu-toggle');
  const nav = header.querySelector('.primary-nav');
  const theme = header.querySelector('[data-home-theme]');
  const system = matchMedia('(prefers-color-scheme: dark)');
  const mobile = matchMedia('(max-width: 639px)');
  const root = document.documentElement;
  const themeKey = 'paschoalick-theme';

  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.hidden = mobile.matches && !open;
  }

  function applyTheme(value) {
    const dark = value === 'dark' || (value !== 'light' && system.matches);
    root.dataset.theme = dark ? 'dark' : 'light';
    theme.setAttribute('aria-checked', String(dark));
  }

  function storedTheme() {
    try { return localStorage.getItem(themeKey); } catch { return null; }
  }

  let choice = storedTheme();
  applyTheme(choice);
  theme.addEventListener('click', () => {
    choice = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(themeKey, choice); } catch {}
    applyTheme(choice);
  });
  system.addEventListener('change', () => applyTheme(choice));
  window.addEventListener('storage', event => {
    if (event.key !== themeKey && event.key !== null) return;
    choice = storedTheme();
    applyTheme(choice);
  });

  header.dataset.ready = '';
  setMenu(false);
  mobile.addEventListener('change', () => setMenu(false));
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || !mobile.matches) return;
    setMenu(false);
    if (link.hash && link.getAttribute('href').startsWith('#')) {
      const target = document.getElementById(link.hash.slice(1));
      target?.setAttribute('tabindex', '-1');
      target?.focus({ preventScroll: true });
    }
  });
  document.addEventListener('click', event => {
    if (mobile.matches && !header.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || menu.getAttribute('aria-expanded') !== 'true') return;
    setMenu(false);
    menu.focus();
  });

  const anchors = [...nav.querySelectorAll('a[href^="#"]')];
  const sections = anchors.map(link => ({
    link,
    section: document.getElementById(link.hash.slice(1)),
  })).filter(item => item.section);

  function updateNavigation() {
    const height = header.getBoundingClientRect().height;
    root.style.setProperty('--menu-height', height + 'px');
    const line = height + Math.min(innerHeight * .24, 180);
    const current = sections.filter(item => item.section.getBoundingClientRect().top <= line)
      .sort((a, b) => b.section.getBoundingClientRect().top - a.section.getBoundingClientRect().top)[0];
    for (const link of anchors) {
      if (link === current?.link) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }

  let frame;
  function scheduleNavigation() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(updateNavigation);
  }
  addEventListener('scroll', scheduleNavigation, { passive: true });
  new ResizeObserver(scheduleNavigation).observe(header);
  updateNavigation();
})();
