/* Post action bar: one panel open at a time (comments, share, subscribe),
   native share sheet on small screens, copy-link, #comments deep links. */
(function () {
  var root = document.querySelector('.post-actions');
  if (!root) return;

  var buttons = Array.prototype.slice.call(root.querySelectorAll('[data-panel]'));
  var panels = Array.prototype.slice.call(root.querySelectorAll('.pa-panel'));
  var toast = root.querySelector('.pa-toast');
  var toastTimer;

  /* GoatCounter event (no cookies). Links and buttons use data-goatcounter-click instead. */
  function track(path, title) {
    if (window.goatcounter && window.goatcounter.count) {
      window.goatcounter.count({ path: path, title: title, event: true });
    }
  }

  function setOpen(id) {
    panels.forEach(function (p) {
      var open = p.id === id;
      p.classList.toggle('is-open', open);
    });
    buttons.forEach(function (b) {
      b.setAttribute('aria-expanded', String(b.getAttribute('data-panel') === id));
    });
  }

  function isOpen(id) {
    var p = document.getElementById(id);
    return p && p.classList.contains('is-open');
  }

  function say(msg) {
    if (!toast) return;
    clearTimeout(toastTimer);
    toast.textContent = msg;
    toast.classList.add('is-visible');
    toastTimer = setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 2200);
  }

  buttons.forEach(function (b) {
    b.addEventListener('click', function () {
      var id = b.getAttribute('data-panel');

      /* Small screens: the Share button is only visible there, so prefer the OS share sheet. */
      if (id === 'share-panel') track(navigator.share ? 'share-native' : 'open-share', 'Share button (mobile)');
      if (id === 'share-panel' && navigator.share) {
        navigator.share({ title: document.title, url: location.href.split('#')[0] })
          .catch(function (err) {
            if (err && err.name !== 'AbortError') setOpen('share-panel');
          });
        return;
      }

      setOpen(isOpen(id) ? null : id);
      if (id === 'subscribe-panel' && isOpen(id)) {
        var email = document.getElementById('pa-subscribe-email');
        if (email) email.focus({ preventScroll: true });
      }
    });
  });

  /* Copy link (all instances: inline icons and the share panel). */
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) { /* ignore */ }
    document.body.removeChild(ta);
  }

  root.addEventListener('click', function (e) {
    var a = e.target.closest('.js-copy-link');
    if (!a) return;
    e.preventDefault();
    var url = a.getAttribute('href');
    var done = function () { say('Link copied'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, function () { fallbackCopy(url); done(); });
    } else {
      fallbackCopy(url);
      done();
    }
  });

  /* Deep links: #comments, #comment-form, #cf-... open the comments panel. */
  function openFromHash() {
    var h = location.hash;
    if (!h || !document.getElementById('comments')) return;
    if (h === '#comments' || h === '#comment-form' || h.indexOf('#cf-') === 0) {
      setOpen('comments');
      var target = document.querySelector(h) || document.getElementById('comments');
      var bar = root.querySelector('.pa-bar');
      (bar || target).scrollIntoView({ block: 'start' });
    }
  }

  window.addEventListener('hashchange', openFromHash);
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href="#comments"]');
    if (a && location.hash === '#comments') {
      e.preventDefault();
      openFromHash();
    }
  });
  openFromHash();
})();
