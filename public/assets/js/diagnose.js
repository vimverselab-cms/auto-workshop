/* Diagnose page: system -> symptoms (max 5) -> notes -> result board with running estimate. */
(function () {
  var esc = Store.esc, E = Estimate, $ = function (s) { return document.querySelector(s); };
  var MAX = 5;
  var saved = Store.read(CONFIG.storageKeys.diagnosis, {}) || {};
  var pSys = Store.param('system'), pSym = Store.param('symptom');
  var validSym = function (id) { return DATA.symptoms.some(function (s) { return s.id === id; }); };
  var st = {
    system: DATA.systems.some(function (s) { return s.id === pSys; }) ? pSys : (saved.system && DATA.systems.some(function (s) { return s.id === saved.system; }) ? saved.system : DATA.systems[0].id),
    picked: (Array.isArray(saved.picked) ? saved.picked : Store.draft.symptoms).filter(validSym).slice(0, MAX),
    notes: typeof saved.notes === 'string' ? saved.notes.slice(0, 600) : '',
    ran: false
  };
  if (pSym && validSym(pSym) && st.picked.indexOf(pSym) === -1 && st.picked.length < MAX) st.picked.push(pSym);

  function persist() {
    Store.write(CONFIG.storageKeys.diagnosis, { system: st.system, picked: st.picked, notes: st.notes, at: Date.now() });
    Store.saveDraft({ symptoms: st.picked, notes: st.notes });
  }

  function step() {
    var n = st.ran ? 4 : st.notes ? 3 : st.picked.length ? 2 : 1;
    document.querySelectorAll('#dx-stepper li').forEach(function (li, i) {
      li.classList.toggle('is-done', i + 1 < n);
      li.classList.toggle('is-current', i + 1 === n);
    });
  }

  function renderSystems() {
    $('#dx-systems').innerHTML = DATA.systems.map(function (s) {
      var count = st.picked.filter(function (id) { return DATA.symptoms.find(function (x) { return x.id === id; }).system === s.id; }).length;
      return '<button type="button" class="system-tab" role="tab" aria-selected="' + (s.id === st.system) + '" aria-controls="dx-symptoms" data-dx-system="' + s.id + '"><i data-lucide="' + s.icon + '" class="h-[18px] w-[18px] flex-none"></i><span class="flex-1">' + esc(s.label) + '</span>' + (count ? '<span class="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1.5 font-mono text-[0.68rem] text-primary-ink">' + count + '</span>' : '') + '</button>';
    }).join('');
  }
  function renderSymptoms() {
    var list = DATA.symptoms.filter(function (s) { return s.system === st.system; });
    $('#dx-symptoms').innerHTML = list.map(function (s) {
      var on = st.picked.indexOf(s.id) !== -1;
      return '<label class="symptom-opt relative"><input type="checkbox" value="' + s.id + '"' + (on ? ' checked' : '') + (!on && st.picked.length >= MAX ? ' disabled' : '') + '>' +
        '<span class="box" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></span>' +
        '<span class="flex-1 text-[0.93rem] font-medium leading-snug">' + esc(s.label) + '</span><span class="sev sev-' + s.severity + '">' + s.severity + '</span></label>';
    }).join('');
    $('#dx-count').textContent = st.picked.length + ' of ' + MAX + ' selected';
    $('#dx-picked').innerHTML = st.picked.map(function (id) {
      var s = DATA.symptoms.find(function (x) { return x.id === id; });
      return '<button type="button" class="chip chip-btn" data-unpick="' + id + '"><span>' + esc(s.label) + '</span><i data-lucide="x" class="h-3.5 w-3.5"></i><span class="visually-hidden">Remove</span></button>';
    }).join('');
    var high = st.picked.some(function (id) { return DATA.symptoms.find(function (x) { return x.id === id; }).severity === 'high'; });
    $('#dx-run').disabled = !st.picked.length;
    $('#dx-hint').innerHTML = !st.picked.length ? 'Select at least one symptom.' : st.picked.length >= MAX ? 'Maximum of ' + MAX + ' reached. Remove one to pick another.' :
      high ? '<span class="font-semibold text-danger">High-severity symptom selected.</span> Avoid driving far; we can collect the car.' : 'Ready when you are.';
    renderSystems();
    step();
    lucide.createIcons();
  }

  function renderBoard() {
    var r = E.fromSymptoms(st.picked);
    var est = E.compute({ services: r.services, vehicle: Store.vehicle });
    var syms = st.picked.map(function (id) { return DATA.symptoms.find(function (x) { return x.id === id; }); });
    var col = function (title, icon, html, arrow) {
      return '<div class="board-col panel p-5">' + (arrow ? '<span class="board-arrow" aria-hidden="true"><i data-lucide="arrow-right" class="h-4 w-4"></i></span>' : '') +
        '<p class="flex items-center gap-2 font-mono text-[0.7rem] uppercase tracking-[0.14em] text-muted"><i data-lucide="' + icon + '" class="h-4 w-4"></i>' + title + '</p><div class="mt-4 grid gap-2.5">' + html + '</div></div>';
    };
    var symHtml = syms.map(function (s) {
      return '<div class="rounded-xl border border-line bg-surface-2 p-3.5"><div class="flex items-start justify-between gap-2"><span class="text-[0.92rem] font-semibold leading-snug">' + esc(s.label) + '</span><span class="sev sev-' + s.severity + '">' + s.severity + '</span></div><p class="mt-1 text-[0.78rem] text-muted">' + esc(DATA.systems.find(function (x) { return x.id === s.system; }).label) + '</p></div>';
    }).join('') + (st.notes ? '<div class="rounded-xl border border-dashed border-line p-3.5 text-[0.85rem] text-muted"><span class="font-semibold text-ink">Your note:</span> ' + esc(st.notes) + '</div>' : '');
    var causeHtml = r.causes.map(function (c) {
      return '<div class="rounded-xl border border-line p-3.5"><div class="flex items-start justify-between gap-2"><span class="text-[0.92rem] font-semibold leading-snug">' + esc(c.label) + '</span><span class="conf conf-' + c.confidence + ' whitespace-nowrap">' + E.confLabel[c.confidence] + '</span></div><p class="mt-1 text-[0.78rem] text-muted">From: ' + esc(c.from) + '</p></div>';
    }).join('');
    var svcHtml = est.lines.map(function (l) {
      var s = E.service(l.id);
      return '<div class="rounded-xl border border-line p-3.5"><div class="flex items-center justify-between gap-2"><span class="code-tag">' + esc(s.code) + '</span><span class="font-mono text-[0.72rem] text-muted">' + E.duration(s.minutes) + '</span></div>' +
        '<a href="/service?id=' + s.id + '" class="mt-2 block text-[0.92rem] font-semibold leading-snug hover:underline">' + esc(s.title) + '</a>' +
        '<div class="mt-3 flex items-center justify-between gap-2"><span class="font-mono text-[0.92rem] font-semibold num">' + E.range(l.from, l.to) + '</span>' +
        '<button type="button" class="btn btn-sm add-toggle" data-add-service="' + s.id + '" data-off="Add" aria-pressed="false"><i data-icon data-lucide="plus" class="h-4 w-4"></i><span data-label>Add</span></button></div></div>';
    }).join('');
    $('#dx-board').innerHTML = col('Symptoms', 'stethoscope', symHtml, true) + col('Likely causes', 'search-check', causeHtml, true) + col('Recommended services', 'wrench', svcHtml, false);
    $('#dx-total').textContent = E.range(est.servicesFrom, est.servicesTo);
    $('#dx-total-note').textContent = r.services.length + ' service' + (r.services.length > 1 ? 's' : '') + ' · inspection ' + E.money(CONFIG.fees.inspection) + ' extra, adjusted against the repair' + (E.vehicleFactor(Store.vehicle).cls ? ' · adjusted for your car' : '');
    $('#dx-book').href = '/book?from=diagnose';
    $('#dx-result-wrap').hidden = false;
    Shell.observe($('#dx-board'));
  }

  document.addEventListener('click', function (e) {
    var t;
    if ((t = e.target.closest('[data-dx-system]'))) { st.system = t.getAttribute('data-dx-system'); persist(); renderSymptoms(); return; }
    if ((t = e.target.closest('[data-unpick]'))) { var id = t.getAttribute('data-unpick'); st.picked = st.picked.filter(function (x) { return x !== id; }); persist(); renderSymptoms(); if (st.ran) { if (st.picked.length) renderBoard(); else { st.ran = false; $('#dx-result-wrap').hidden = true; step(); } } return; }
    if (e.target.closest('#dx-run')) {
      st.ran = true; persist(); renderBoard(); step();
      var wrap = $('#dx-result-wrap');
      wrap.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      return;
    }
    if (e.target.closest('#dx-clear')) { st.picked = []; st.notes = ''; st.ran = false; $('#dx-notes').value = ''; $('#dx-notes-count').textContent = '0'; $('#dx-result-wrap').hidden = true; persist(); renderSymptoms(); return; }
    if (e.target.closest('#dx-add-all')) { Store.addMany(E.fromSymptoms(st.picked).services); return; }
    if (e.target.closest('#dx-book')) { persist(); Store.addMany(E.fromSymptoms(st.picked).services); }
  });
  document.addEventListener('change', function (e) {
    var cb = e.target.closest('#dx-symptoms input[type="checkbox"]');
    if (!cb) return;
    if (cb.checked && st.picked.length < MAX && st.picked.indexOf(cb.value) === -1) st.picked.push(cb.value);
    if (!cb.checked) st.picked = st.picked.filter(function (x) { return x !== cb.value; });
    persist(); renderSymptoms();
    if (st.ran && st.picked.length) renderBoard();
    var again = document.querySelector('#dx-symptoms input[value="' + cb.value + '"]');
    if (again) again.focus();
  });
  $('#dx-notes').addEventListener('input', function (e) { st.notes = e.target.value.slice(0, 600); $('#dx-notes-count').textContent = String(st.notes.length); persist(); step(); });

  $('#dx-notes').value = st.notes;
  $('#dx-notes-count').textContent = String(st.notes.length);
  renderSymptoms();
  if (pSym && st.picked.length) { st.ran = true; renderBoard(); step(); }
  Shell.observe();
})();
