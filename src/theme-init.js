// @wwwaiyan/design: apply the saved theme before first paint so there is no flash.
// Served as an external file (not inline) so sites can use a strict CSP without 'unsafe-inline'.
(function () {
  var theme = null;
  try { theme = localStorage.getItem('theme'); } catch (e) { /* storage blocked */ }
  if (theme !== 'dark' && theme !== 'light') theme = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  document.documentElement.classList.toggle('dark', theme === 'dark');
})();
