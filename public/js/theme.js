// Runs before the page paints, to avoid a flash of the wrong theme.
try {
  const saved = localStorage.getItem('theme');
  if (saved) document.documentElement.dataset.theme = saved;
} catch (e) {}
