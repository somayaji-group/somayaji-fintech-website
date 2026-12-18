// Inner pages (About, Platform, Partner, Media, Contact, legal pages).
// Tabs, the OrangeCREDOS loan-journey stepper, blog topic filters and the forms.
// Forms send to the forms API on this server (/api/contact) with its usual field names.
(function () {
  'use strict';

  // ---------- Tabs (OrangeONE modules) ----------
  document.querySelectorAll('[role="tablist"].tabs').forEach(function (list) {
    var tabs = [].slice.call(list.querySelectorAll('[role="tab"]'));
    function pick(t, focus) {
      tabs.forEach(function (x) {
        var on = x === t;
        x.setAttribute('aria-selected', on);
        x.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(x.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      if (focus) t.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(t); });
      t.addEventListener('keydown', function (e) {
        var j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null;
        if (j === null) return;
        e.preventDefault();
        pick(tabs[(j + tabs.length) % tabs.length], true);
      });
    });
  });

  // ---------- OrangeCREDOS: seven-stage loan journey ----------
  var ol = document.querySelector('.journey .steps');
  if (ol) {
    var stages = [
      ['Attract', 'Orange<b>LEAD</b>', 'From leads to leaps', 'Every enquiry is captured, whichever channel it comes from.', ['Lead management', 'Portal, social and branch enquiries', 'DSA and partner leads']],
      ['Onboard', 'Orange<b>EMBARK</b> + Orange<b>CKYC</b>', 'Digital onboarding and centralised KYC', 'Customers are verified and onboarded digitally, in minutes.', ['eKYC and CKYC', 'Aadhaar and PAN checks', '100+ verification APIs']],
      ['Decide', 'Orange<b>LOS</b>', 'Configurable credit and business rules', 'Credit decisions follow your policy, every time.', ['Bank statement analysis', 'Credit bureau checks', 'Underwriting and rule engines']],
      ['Disburse', 'Orange<b>LOS</b>', 'Sanction to payout', 'Approved loans move to disbursement without paper.', ['Sanction', 'Documentation', 'Disbursement']],
      ['Manage', 'Orange<b>LMS</b>', 'Transforming the loan journey', 'Every loan is serviced in one place until closure.', ['Loan management', 'Servicing', 'Customer requests']],
      ['Collect', 'Orange<b>LMS</b>', 'Collections that keep pace', 'Reminders and field teams work from the same live data.', ['Reminders', 'Collections', 'Field collection']],
      ['Recover', 'Orange<b>LEGAL</b>', 'Recovery, reinvented', 'Overdue accounts move to tracked, compliant legal recovery.', ['Legal recovery', 'Case tracking', 'Compliance']]
    ];
    var bar = ol.querySelector('.bar'), cur = 0, timer = null, n = stages.length;
    stages.forEach(function (s, i) {
      var li = document.createElement('li');
      li.className = 'step';
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', 'false');
      b.tabIndex = -1;
      b.innerHTML = '<span class="num">' + (i + 1) + '</span><span class="name">' + s[0] + '</span>';
      b.addEventListener('click', function () { stop(); show(i); });
      b.addEventListener('keydown', function (e) {
        var j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null;
        if (j === null) return;
        e.preventDefault(); stop(); show((j + n) % n);
        btns[(j + n) % n].focus();
      });
      li.appendChild(b);
      ol.appendChild(li);
    });
    var btns = ol.querySelectorAll('button');
    var show = function (i) {
      cur = i;
      var s = stages[i];
      btns.forEach(function (b, k) { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
      if (bar) bar.style.width = ((i + 1) / n * 100) + '%';
      document.getElementById('sd-mod').innerHTML = s[1];
      document.getElementById('sd-line').textContent = s[0] + ' · ' + s[2];
      document.getElementById('sd-what').textContent = s[3];
      var list = document.getElementById('sd-list');
      list.textContent = '';
      s[4].forEach(function (x) { var li = document.createElement('li'); li.textContent = x; list.appendChild(li); });
    };
    var stop = function () { if (timer) { clearInterval(timer); timer = null; } };
    show(0);
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduce && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting && timer === null && cur < n - 1) {
            timer = setInterval(function () { if (cur >= n - 1) { stop(); return; } show(cur + 1); }, 3500);
          }
          if (!e.isIntersecting) stop();
        });
      }, { threshold: 0.5 }).observe(ol);
    }
  }

  // ---------- Filter pills ----------
  document.querySelectorAll('.filters').forEach(function (group) {
    var buttons = [].slice.call(group.querySelectorAll('button'));
    var items = [].slice.call(document.querySelectorAll('[data-topic]'));
    var empty = group.parentNode.querySelector('.filter-empty');
    buttons.forEach(function (btn, i) {
      btn.addEventListener('click', function () {
        buttons.forEach(function (b) { b.setAttribute('aria-pressed', b === btn); });
        if (!group.hasAttribute('data-filter')) return;
        var topic = i === 0 ? '' : btn.textContent.trim();
        var shown = 0;
        items.forEach(function (it) {
          var on = !topic || it.getAttribute('data-topic') === topic;
          it.hidden = !on;
          if (on) shown++;
        });
        if (empty) empty.hidden = shown > 0;
      });
    });
  });

  // ---------- Forms ----------
  var rules = {
    name: function (v) { return v.trim().length >= 2 && v.length <= 100; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) && v.length <= 150; },
    phone: function (v) { return v.trim() === '' || /^[0-9+\-\s()]{7,20}$/.test(v.trim()); }
  };
  var ruleText = {
    name: 'Please enter your name (at least 2 letters).',
    email: 'Please enter a valid email address.',
    phone: 'Please enter a valid phone number (digits, +, spaces and brackets only).'
  };

  function stamp(form) { form.elements['started_at'].value = String(Date.now()); }

  function check(form) {
    var ok = true;
    [].forEach.call(form.querySelectorAll('input:not([type=hidden]):not([type=radio]), select, textarea'), function (el) {
      if (el.name === 'company_website') return;
      var msg = '';
      if (el.required && el.type === 'checkbox' && !el.checked) msg = 'Please tick this box to continue.';
      else if (el.required && !el.value.trim()) msg = 'Please fill in this field.';
      else if (rules[el.name] && (el.value.trim() || el.required) && !rules[el.name](el.value)) msg = ruleText[el.name];
      else if (el.type === 'url' && el.value.trim() && !/^\S+\.\S+$/.test(el.value.trim())) msg = 'Please enter a website address.';
      el.setCustomValidity(msg);
      el.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (msg) ok = false;
    });
    // required radio groups (for example "Partnership type")
    [].forEach.call(form.querySelectorAll('input[type=radio][required]'), function (r) {
      var picked = form.querySelector('input[type=radio][name="' + r.name + '"]:checked');
      var pills = r.closest('.pills');
      if (pills) pills.classList.toggle('invalid', !picked);
      r.setCustomValidity(picked ? '' : 'Please choose one option.');
      if (!picked) ok = false;
    });
    return ok;
  }

  // Everything except name, email and phone goes into the message, one line per field.
  function compose(form) {
    var lines = [], seen = {};
    [].forEach.call(form.querySelectorAll('[data-label]'), function (el) {
      if (el.type === 'radio') {
        if (seen[el.name]) return;
        seen[el.name] = true;
        var c = form.querySelector('input[type=radio][name="' + el.name + '"]:checked');
        if (c) lines.push(el.getAttribute('data-label') + ': ' + c.getAttribute('data-text'));
        return;
      }
      var v = el.value.trim();
      if (v) lines.push(el.getAttribute('data-label') + ':' + (el.tagName === 'TEXTAREA' ? '\n' : ' ') + v);
    });
    return lines;
  }

  function send(form, data, done, fail) {
    var button = form.querySelector('button[type="submit"]');
    var label = button.textContent;
    button.disabled = true;
    button.textContent = 'Sending...';
    fetch(form.getAttribute('action'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data)
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (body) { return { res: res, body: body }; });
    }).then(function (r) {
      if (r.res.ok) { done(); return; }
      if (r.res.status === 422 && r.body.errors) {
        var first = Object.keys(r.body.errors)[0];
        fail((r.body.errors[first] && r.body.errors[first][0]) || r.body.message || 'Please check your details and try again.');
      } else if (r.res.status === 429) {
        fail('Too many attempts. Please wait a few minutes and try again.');
      } else {
        fail('Sorry, we could not send this. Please try again, or email us directly.');
      }
    }).catch(function () {
      fail('Network problem. Please check your connection and try again.');
    }).then(function () {
      button.disabled = false;
      button.textContent = label;
    });
  }

  document.querySelectorAll('form.fc[data-form]').forEach(function (form) {
    var okBox = form.querySelector('.f-ok'), errBox = form.querySelector('.f-err');
    var errText = errBox ? errBox.textContent : '';
    stamp(form);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      okBox.hidden = true;
      errBox.textContent = errText;
      if (!check(form)) { errBox.hidden = false; form.reportValidity(); return; }
      errBox.hidden = true;
      var subject = form.getAttribute('data-subject');
      var picked = form.querySelector('input[type=radio][data-subject]:checked');
      if (picked) subject = picked.getAttribute('data-subject');
      var lines = compose(form);
      var heading = form.querySelector('h2') ? form.querySelector('h2').textContent.trim() : 'Website form';
      var data = {
        name: form.elements['name'].value.trim(),
        email: form.elements['email'].value.trim(),
        phone: form.elements['phone'] ? form.elements['phone'].value.trim() : '',
        subject: subject,
        message: ('Form: ' + heading + (lines.length ? '\n' + lines.join('\n') : '')).slice(0, 3000),
        site: form.elements['site'].value,
        started_at: form.elements['started_at'].value,
        company_website: form.elements['company_website'].value,
        consent: form.elements['consent'] && form.elements['consent'].checked ? '1' : ''
      };
      send(form, data, function () {
        form.reset();
        stamp(form);
        okBox.hidden = false;
      }, function (msg) {
        errBox.textContent = msg;
        errBox.hidden = false;
      });
    });
    // clear the highlight as soon as the person fixes a field
    form.addEventListener('input', function (e) {
      if (e.target.getAttribute('aria-invalid') === 'true') {
        e.target.setCustomValidity('');
        e.target.setAttribute('aria-invalid', 'false');
      }
      if (e.target.type === 'radio') {
        var pills = e.target.closest('.pills');
        if (pills) pills.classList.remove('invalid');
        [].forEach.call(form.querySelectorAll('input[type=radio][name="' + e.target.name + '"]'), function (r) { r.setCustomValidity(''); });
      }
    });
  });

  // Newsletter (Insights page): collects the email address only.
  document.querySelectorAll('form[data-form="newsletter"]').forEach(function (form) {
    var msg = form.querySelector('.nl-msg');
    stamp(form);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = form.elements['email'];
      if (!rules.email(email.value)) {
        email.setCustomValidity(ruleText.email);
        form.reportValidity();
        email.setCustomValidity('');
        return;
      }
      msg.hidden = true;
      send(form, {
        name: 'Newsletter subscriber',
        email: email.value.trim(),
        phone: '',
        subject: form.getAttribute('data-subject'),
        message: 'Please add me to the SOMAYAJI FinTECH newsletter.',
        site: form.elements['site'].value,
        started_at: form.elements['started_at'].value,
        company_website: form.elements['company_website'].value,
        consent: '1'
      }, function () {
        form.classList.add('done');
        [].forEach.call(form.children, function (c) { if (c !== msg) c.style.display = 'none'; });
        msg.textContent = "You're subscribed. Look out for our next email.";
        msg.hidden = false;
      }, function (text) {
        msg.textContent = text;
        msg.hidden = false;
      });
    });
  });

  // Contact page: pre-select "I'm interested in" from the link, for example /contact/#white-label
  var interest = { 'orangeone': 'orangeone', 'orangecredos': 'orangecredos', 'orangefinnex': 'orangefinnex', 'partner': 'partnership', 'partnership': 'partnership', 'white-label': 'white-label', 'other': 'other' };
  function preselect() {
    var key = interest[(location.hash || '').slice(1).toLowerCase()];
    if (!key) return;
    var r = document.querySelector('form[data-form="contact"] input[type=radio][value="' + key + '"]');
    if (r) r.checked = true;
  }
  preselect();
  window.addEventListener('hashchange', preselect);
})();
