// @wwwaiyan/design: apply the saved theme before first paint so there is no flash.
// Served as an external file (not inline) so sites can use a strict CSP without 'unsafe-inline'.
(function () {
  var theme = null;
  try { theme = localStorage.getItem('theme'); } catch (e) { /* storage blocked */ }
  var defaultTheme = document.currentScript?.dataset.defaultTheme;
  if (theme !== 'dark' && theme !== 'light') {
    theme = defaultTheme || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  }
  document.documentElement.classList.toggle('dark', theme === 'dark');
  var palette = null;
  try { palette = localStorage.getItem('palette'); } catch (e) { /* storage blocked */ }
  if (palette === 'cyan' || palette === 'amber' || palette === 'mint') document.documentElement.dataset.palette = palette;
})();
