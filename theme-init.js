/* Humans After Automation: runs in <head> before first paint.
   Marks JavaScript as available and applies the saved or preferred theme.
   Kept in its own file (not inline) so the Content-Security-Policy needs no 'unsafe-inline'. */
document.documentElement.className += ' js';
(function () {
  var t = null;
  try { t = localStorage.getItem('haa-theme'); } catch (e) { /* storage unavailable */ }
  if (t !== 'evening' && t !== 'daylight') {
    t = (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches) ? 'evening' : 'daylight';
  }
  document.documentElement.setAttribute('data-theme', t);
})();
