/* Theme switcher. The inline script in <head> applies the initial theme
   (stored choice, else the OS preference) without flicker; this script only
   syncs the switch state and stores a choice on an explicit user toggle. */
(function() {
  var toggle = document.getElementById('theme-toggle');
  if (!toggle) return;

  var root = document.documentElement;

  function isDark() {
    if (root.classList.contains('dark-theme')) return true;
    if (root.classList.contains('light-theme')) return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  toggle.setAttribute('aria-checked', isDark() ? 'true' : 'false');

  toggle.addEventListener('click', function() {
    var dark = !isDark();
    root.classList.toggle('dark-theme', dark);
    root.classList.toggle('light-theme', !dark);
    toggle.setAttribute('aria-checked', dark ? 'true' : 'false');
    try {
      localStorage.setItem('theme', dark ? 'dark' : 'light');
    } catch (e) {
      /* Storage unavailable: the choice applies for this page only */
    }
  });
})();
