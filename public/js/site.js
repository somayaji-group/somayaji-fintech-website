// Small site-wide behaviour: the privacy notice. No tracking.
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
