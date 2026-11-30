(() => {
  const root = document.documentElement;
  const toggles = [...document.querySelectorAll('.site-theme')];
  function syncTheme() {
    for (const button of toggles) {
      button.setAttribute('aria-label', root.dataset.theme === 'dark' ? '切换浅色主题' : '切换深色主题');
    }
  }
  for (const button of toggles) {
    button.hidden = false;
    button.addEventListener('click', () => {
      const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = theme;
      try { localStorage.setItem('ai-pm-theme', theme); } catch {}
      syncTheme();
      dispatchEvent(new Event('site-theme-change'));
    });
  }
  syncTheme();
  addEventListener('pageshow', () => {
    try {
      const saved = localStorage.getItem('ai-pm-theme');
      if (saved === 'light' || saved === 'dark') root.dataset.theme = saved;
    } catch {}
    syncTheme();
    dispatchEvent(new Event('site-theme-change'));
  });

  const outline = document.querySelector('.reading-toc');
  if (!outline) return;
  const chapters = [...outline.querySelectorAll('a[href^="#"]')].map(link => ({
    link, section: document.getElementById(link.hash.slice(1))
  })).filter(item => item.section);
  if (!chapters.length) return;
  const header = document.querySelector('.site-header');
  let frame = 0;
  let current;
  function refresh() {
    frame = 0;
    const line = (header?.getBoundingClientRect().bottom || 0) + 48;
    let active;
    for (const item of chapters) {
      if (item.section.getBoundingClientRect().top <= line) active = item.link;
    }
    if (scrollY > 0 && scrollY + innerHeight >= root.scrollHeight - 2) active = chapters.at(-1).link;
    if (current === active) return;
    current?.removeAttribute('aria-current');
    active?.setAttribute('aria-current', 'location');
    current = active;
  }
  const schedule = () => { if (!frame) frame = requestAnimationFrame(refresh); };
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  addEventListener('hashchange', schedule);
  addEventListener('pageshow', schedule);
  schedule();
})();
