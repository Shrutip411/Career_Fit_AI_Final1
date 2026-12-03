/* ==========================================================================
   CAREER FIT AI — Assessment page
   Renders skill sliders, validates input, calls Flask via CareerFitAPI,
   stores the real response, then redirects to /results.
   ========================================================================== */
(function () {
  'use strict';
  const CF = window.CareerFit;
  const form = document.getElementById('assessmentForm');
  if (!form) return;

  const nameEl = document.getElementById('studentName');
  const cgpaEl = document.getElementById('cgpa');
  const alertEl = document.getElementById('formAlert');
  const submitBtn = document.getElementById('submitBtn');
  const overlay = document.getElementById('loadingOverlay');
  const NAME_RE = /^[\p{L}][\p{L}\s.'-]{1,59}$/u;

  /* ----------------------- render skill controls ----------------------- */
  function skillCard(s) {
    const col = document.createElement('div');
    col.className = 'col-md-6';
    col.innerHTML =
      '<div class="skill-card" data-skill="' + s.key + '">' +
        '<div class="skill-top">' +
          '<span class="icon-tile sm"><i class="bi ' + s.icon + '"></i></span>' +
          '<div><div class="name"><label for="num-' + s.key + '">' + CF.escapeHtml(s.label) + '</label></div><div class="hint">' + CF.escapeHtml(s.hint) + '</div></div>' +
          '<span class="level-badge level-0" data-level>Not rated</span>' +
        '</div>' +
        '<div class="skill-controls">' +
          '<input type="range" class="cf-range" min="0" max="10" step="1" value="0" id="range-' + s.key + '" aria-label="' + CF.escapeHtml(s.label) + ' slider">' +
          '<input type="number" class="form-control" min="0" max="10" step="1" value="0" inputmode="numeric" id="num-' + s.key + '" name="' + s.key + '">' +
        '</div>' +
        '<div class="skill-scale"><span>0</span><span>5</span><span>10</span></div>' +
        '<div class="invalid-feedback d-block" data-error style="display:none!important">Enter a whole number from 0 to 10.</div>' +
      '</div>';
    return col;
  }
  const techBox = document.getElementById('technicalSkills');
  const coreBox = document.getElementById('coreSkills');
  CF.SKILLS.forEach(function (s) { (s.group === 'tech' ? techBox : coreBox).appendChild(skillCard(s)); });

  /* ---------------------------- state helpers ---------------------------- */
  function skillEls(key) {
    const card = form.querySelector('[data-skill="' + key + '"]');
    return { card: card, range: card.querySelector('input[type=range]'), num: card.querySelector('input[type=number]'),
             badge: card.querySelector('[data-level]'), err: card.querySelector('[data-error]') };
  }
  function readInput() {
    const data = { name: nameEl.value.trim(), cgpa: cgpaEl.value === '' ? '' : Number(cgpaEl.value) };
    CF.SKILLS.forEach(function (s) { const v = skillEls(s.key).num.value; data[s.key] = v === '' ? '' : Number(v); });
    return data;
  }
  function paintSkill(key, value) {
    const e = skillEls(key);
    const v = Math.max(0, Math.min(10, Number(value) || 0));
    e.range.value = v; e.range.style.setProperty('--pct', (v * 10) + '%');
    const lvl = CF.levelFor(v);
    e.badge.textContent = lvl.label; e.badge.className = 'level-badge ' + lvl.cls;
  }

  /* ------------------------------ validation ------------------------------ */
  function setErr(el, bad) { el.classList.toggle('is-invalid', bad); }
  function validName() { const ok = NAME_RE.test(nameEl.value.trim()); setErr(nameEl, !ok); return ok; }
  function validCgpa() {
    const raw = cgpaEl.value.trim(); const n = Number(raw);
    const ok = raw !== '' && isFinite(n) && n >= 0 && n <= 10;
    setErr(cgpaEl, !ok); return ok;
  }
  function validSkill(key) {
    const e = skillEls(key); const raw = e.num.value.trim(); const n = Number(raw);
    const ok = raw !== '' && Number.isInteger(n) && n >= 0 && n <= 10;
    e.card.classList.toggle('is-invalid', !ok);
    e.err.style.cssText = ok ? 'display:none!important' : 'display:block!important';
    return ok;
  }
  function validateAll() {
    const results = [validName(), validCgpa()].concat(CF.SKILLS.map(function (s) { return validSkill(s.key); }));
    return results.every(Boolean);
  }
  function showAlert(msg) { alertEl.textContent = msg; alertEl.classList.remove('d-none'); alertEl.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  function hideAlert() { alertEl.classList.add('d-none'); }

  /* ------------------------------ live summary ------------------------------ */
  const ringEl = document.getElementById('completionRing');
  function refreshSummary() {
    const d = readInput(); const pct = CF.profileCompletion(d);
    ringEl.style.setProperty('--p', pct); document.getElementById('completionText').textContent = pct + '%';
    const rated = CF.SKILLS.filter(function (s) { return Number(d[s.key]) > 0; });
    document.getElementById('sumRated').textContent = rated.length + ' / ' + CF.SKILLS.length;
    const sum = CF.SKILLS.reduce(function (a, s) { return a + (Number(d[s.key]) || 0); }, 0);
    document.getElementById('sumAvg').textContent = rated.length ? (sum / CF.SKILLS.length).toFixed(1) + ' / 10' : '–';
    let top = null; CF.SKILLS.forEach(function (s) { if (Number(d[s.key]) > 0 && (!top || Number(d[s.key]) > Number(d[top.key]))) top = s; });
    document.getElementById('sumTop').textContent = top ? top.label + ' (' + d[top.key] + ')' : '–';
    CF.store.saveDraft(d);
  }

  /* ------------------------------ events ------------------------------ */
  CF.SKILLS.forEach(function (s) {
    const e = skillEls(s.key);
    e.range.addEventListener('input', function () { e.num.value = e.range.value; paintSkill(s.key, e.range.value); validSkill(s.key); refreshSummary(); });
    e.num.addEventListener('input', function () {
      if (e.num.value !== '') paintSkill(s.key, e.num.value);
      validSkill(s.key); refreshSummary();
    });
    e.num.addEventListener('blur', function () { if (e.num.value === '') { e.num.value = 0; paintSkill(s.key, 0); validSkill(s.key); refreshSummary(); } });
  });
  nameEl.addEventListener('input', function () { if (nameEl.classList.contains('is-invalid')) validName(); refreshSummary(); });
  nameEl.addEventListener('blur', function () { if (nameEl.value) validName(); });
  cgpaEl.addEventListener('input', function () { if (cgpaEl.classList.contains('is-invalid') || cgpaEl.value) validCgpa(); refreshSummary(); });

  document.getElementById('resetBtn').addEventListener('click', function () {
    form.reset(); // restores defaults (name/cgpa empty, skills 0)
    CF.SKILLS.forEach(function (s) { paintSkill(s.key, 0); const e = skillEls(s.key); e.card.classList.remove('is-invalid'); e.err.style.cssText = 'display:none!important'; });
    [nameEl, cgpaEl].forEach(function (el) { el.classList.remove('is-invalid'); });
    hideAlert(); CF.store.clearDraft(); refreshSummary(); nameEl.focus();
    CF.toast('Form reset.', 'info');
  });

  /* ------------------------------ restore draft ------------------------------ */
  (function restore() {
    const draft = CF.store.getDraft(); const user = CF.store.getUser();
    if (draft) {
      if (draft.name) nameEl.value = draft.name;
      if (draft.cgpa !== '' && draft.cgpa != null) cgpaEl.value = draft.cgpa;
      CF.SKILLS.forEach(function (s) { if (draft[s.key] !== undefined && draft[s.key] !== '') skillEls(s.key).num.value = draft[s.key]; });
    } else if (user && user.name && user.name !== 'Guest') { nameEl.value = user.name; }
    CF.SKILLS.forEach(function (s) { paintSkill(s.key, skillEls(s.key).num.value); });
    refreshSummary();
  })();

  /* ------------------------------ loading overlay ------------------------------ */
  const MESSAGES = ['Sending your details to the model…', 'Evaluating your skill profile…', 'Ranking career paths…', 'Preparing your results…'];
  let msgTimer = null;
  function showLoading() {
    overlay.classList.add('show'); overlay.setAttribute('aria-hidden', 'false');
    document.querySelectorAll('button[type=submit]').forEach(function (b) { b.disabled = true; });
    let i = 0; const el = document.getElementById('loadingMsg'); el.textContent = MESSAGES[0];
    msgTimer = setInterval(function () { i = (i + 1) % MESSAGES.length; el.textContent = MESSAGES[i]; }, 1400);
  }
  function hideLoading() {
    clearInterval(msgTimer); overlay.classList.remove('show'); overlay.setAttribute('aria-hidden', 'true');
    document.querySelectorAll('button[type=submit]').forEach(function (b) { b.disabled = false; });
  }
  const wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  /* ------------------------------ submit ------------------------------ */
  form.addEventListener('submit', async function (e) {
    e.preventDefault(); hideAlert();
    if (!validateAll()) {
      const first = form.querySelector('.is-invalid');
      if (first) { first.scrollIntoView({ behavior: 'smooth', block: 'center' }); if (first.focus) first.focus({ preventScroll: true }); }
      CF.toast('Please correct the highlighted fields.', 'error'); return;
    }
    const input = readInput();
    if (!CF.SKILLS.some(function (s) { return input[s.key] > 0; })) {
      showAlert('Please rate at least one skill above 0 so the model has something to analyze.'); return;
    }

    showLoading();
    try {
      const started = Date.now();
      const result = await window.CareerFitAPI.predict(input);          // <-- real Flask response
      const elapsed = Date.now() - started;
      if (elapsed < 900) await wait(900 - elapsed);                      // let the loading animation be seen
      const record = CF.store.addResult({ input: input, recommendations: result.recommendations });
      if (!CF.store.getUser()) CF.store.setUser({ name: input.name });
      window.location.href = '/results?id=' + encodeURIComponent(record.id);
    } catch (err) {
      hideLoading();
      showAlert(err && err.message ? err.message : 'Something went wrong while predicting. Please try again.');
      if (window.console) console.error('[CareerFit] prediction failed', err);
    }
  });
})();
