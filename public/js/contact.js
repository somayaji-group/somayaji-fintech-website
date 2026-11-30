// Contact form: checks fields in the browser, then sends them to /api/contact.
// The server checks everything again; this is only for quick feedback.
(function () {
  var form = document.getElementById('contact-form');
  if (!form) return;
  var status = document.getElementById('form-status');
  var button = form.querySelector('button[type="submit"]');
  form.elements['started_at'].value = String(Date.now());

  var rules = {
    name: function (v) { return v.trim().length >= 2 && v.length <= 100; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) && v.length <= 150; },
    phone: function (v) { return v.trim() === '' || /^[0-9+\-\s()]{7,20}$/.test(v.trim()); },
    message: function (v) { return v.trim().length >= 5 && v.length <= 3000; }
  };

  function setError(name, show, text) {
    var err = form.querySelector('.err[data-for="' + name + '"]');
    if (!err) return;
    if (text) err.textContent = text;
    err.parentElement.classList.toggle('invalid', show);
  }

  function showStatus(kind, text) {
    status.className = 'form-status ' + kind;
    status.textContent = text;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    status.className = 'form-status';
    var ok = true;
    Object.keys(rules).forEach(function (name) {
      var valid = rules[name](form.elements[name].value);
      setError(name, !valid);
      if (!valid) ok = false;
    });
    var consent = form.elements['consent'].checked;
    setError('consent', !consent);
    if (!consent) ok = false;
    if (!ok) { showStatus('fail', 'Please correct the highlighted fields.'); return; }

    var data = {};
    new FormData(form).forEach(function (v, k) { data[k] = v; });
    data.consent = consent ? '1' : '';

    button.disabled = true;
    button.textContent = 'Sending...';
    fetch(form.action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data)
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (body) { return { res: res, body: body }; });
    }).then(function (r) {
      if (r.res.ok) {
        form.reset();
        form.elements['started_at'].value = String(Date.now());
        showStatus('ok', r.body.message || 'Thank you. We have received your enquiry and will reply soon.');
      } else if (r.res.status === 422 && r.body.errors) {
        Object.keys(r.body.errors).forEach(function (name) { setError(name, true, r.body.errors[name][0]); });
        showStatus('fail', r.body.message || 'Please correct the highlighted fields.');
      } else if (r.res.status === 429) {
        showStatus('fail', 'Too many attempts. Please wait a few minutes and try again.');
      } else {
        showStatus('fail', 'Sorry, we could not send your enquiry. Please email us directly.');
      }
    }).catch(function () {
      showStatus('fail', 'Network problem. Please check your connection and try again, or email us directly.');
    }).finally(function () {
      button.disabled = false;
      button.textContent = 'Send enquiry';
    });
  });
})();
