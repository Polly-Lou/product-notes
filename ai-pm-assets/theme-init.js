(() => {
  const root = document.documentElement;
  root.dataset.theme = 'light';
  try {
    // Apply the newly chosen default once, then continue remembering toggles.
    const defaultKey = 'ai-pm-default-theme';
    if (localStorage.getItem(defaultKey) !== 'warm-paper') {
      localStorage.setItem(defaultKey, 'warm-paper');
      localStorage.setItem('ai-pm-theme', 'light');
    }
    const saved = localStorage.getItem('ai-pm-theme');
    if (saved === 'light' || saved === 'dark') root.dataset.theme = saved;
  } catch {}
})();
