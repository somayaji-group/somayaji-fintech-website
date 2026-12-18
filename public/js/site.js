// Small site-wide behaviour: the menu and the privacy notice. No tracking.

// Menu: items with an arrow open their list of pages on hover (computers) or on tap/click (phones).
(function () {
  var items = document.querySelectorAll('.nav li');
  function closeAll(except) {
    items.forEach(function (li) {
      if (li !== except && li.classList.contains('open')) {
        li.classList.remove('open');
        var b = li.querySelector('button.nav-btn');
        if (b) b.setAttribute('aria-expanded', 'false');
      }
    });
  }
  document.querySelectorAll('.nav button.nav-btn').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var li = btn.parentElement;
      var open = !li.classList.contains('open');
      closeAll(li);
      li.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (!open) btn.blur();
    });
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.nav li.open')) closeAll(null);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(null); });
})();
(function () {
  var box = document.getElementById('cookie-notice');
  var ok = document.getElementById('cookie-ok');
  if (!box || !ok) return;
  try {
    if (localStorage.getItem('privacy-ok') === '1') return;
  } catch (e) { /* storage blocked: still show the notice */ }
  box.classList.add('show');
  ok.addEventListener('click', function () {
    try { localStorage.setItem('privacy-ok', '1'); } catch (e) {}
    box.classList.remove('show');
  });
})();
