/* =========================================================================
   Landing page: symptom finder, services grid, packages strip, equipment,
   estimate table, coverage map, reviews slider and FAQ.
   ========================================================================= */
(function () {
  var esc = Store.esc, E = Estimate, $ = function (s) { return document.querySelector(s); };
  var MAX = 3;
  var state = { system: DATA.systems[0].id, picked: [] };

  /* ---------- symptom finder ---------- */
  function renderSystems() {
    $('#finder-systems').innerHTML = DATA.systems.map(function (s) {
      var on = s.id === state.system;
      return '<button type="button" class="system-tab" role="tab" aria-selected="' + on + '" aria-controls="finder-symptoms" data-system="' + s.id + '"><i data-lucide="' + s.icon + '" class="h-[18px] w-[18px] flex-none"></i><span>' + esc(s.label) + '</span></button>';
    }).join('');
  }
  function renderSymptoms() {
    var list = DATA.symptoms.filter(function (s) { return s.system === state.system; });
    var sys = DATA.systems.find(function (s) { return s.id === state.system; });
    $('#finder-symptoms').innerHTML = '<p class="mb-1 text-[0.86rem] text-muted">' + esc(sys.blurb) + '</p>' + list.map(function (s) {
      var on = state.picked.indexOf(s.id) !== -1;
      var full = !on && state.picked.length >= MAX;
      return '<label class="symptom-opt relative"><input type="checkbox" value="' + s.id + '"' + (on ? ' checked' : '') + (full ? ' disabled' : '') + '>' +
        '<span class="box" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></span>' +
        '<span class="flex-1 text-[0.94rem] font-medium leading-snug">' + esc(s.label) + '</span><span class="sev sev-' + s.severity + '">' + s.severity + '</span></label>';
    }).join('');
    $('#finder-count').textContent = state.picked.length + ' / ' + MAX;
  }
  function renderResult() {
    var box = $('#finder-result');
    if (!state.picked.length) {
      box.innerHTML = '<div class="grid min-h-[260px] place-items-center text-center"><div><span class="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-white/15"><i data-lucide="stethoscope" class="h-6 w-6 text-primary"></i></span>' +
        '<p class="mt-4 font-head text-[1.15rem] font-bold text-white">Pick up to three symptoms</p><p class="mx-auto mt-1 max-w-[30ch] text-[0.9rem] text-[#B5C3C8]">Likely causes and an indicative estimate appear here as you tap.</p></div></div>';
      lucide.createIcons();
      return;
    }
    var r = E.fromSymptoms(state.picked);
    var est = E.compute({ services: r.services, vehicle: Store.vehicle });
    box.innerHTML = '<ul class="grid gap-2.5">' + r.causes.map(function (c) {
      return '<li class="rounded-xl border border-white/10 bg-white/[0.04] p-3.5"><div class="flex items-center justify-between gap-3"><span class="font-semibold text-white">' + esc(c.label) + '</span><span class="conf conf-' + c.confidence + '">' + E.confLabel[c.confidence] + '</span></div>' +
        '<p class="mt-1.5 font-mono text-[0.72rem] text-[#9FB3BB]">' + c.services.map(function (id) { var s = E.service(id); return esc(s.code) + ' ' + esc(s.title); }).join(' · ') + '</p></li>';
    }).join('') + '</ul>' +
      '<div class="mt-5 flex flex-wrap items-end justify-between gap-4 border-t border-white/10 pt-5">' +
      '<div><p class="font-mono text-[0.66rem] uppercase tracking-[0.14em] text-[#9FB3BB]">Indicative range · ' + r.services.length + ' service' + (r.services.length > 1 ? 's' : '') + '</p><p class="mt-1 font-mono text-[1.35rem] font-semibold text-white num">' + E.range(est.servicesFrom, est.servicesTo) + '</p></div>' +
      '<div class="flex flex-wrap gap-2"><button type="button" class="btn btn-primary btn-sm" data-add-all><i data-lucide="list-plus" class="h-4 w-4"></i>Add all to my estimate</button>' +
      '<a href="/diagnose" class="btn btn-sm !border-white/20 !bg-transparent !text-white" data-open-diagnose>Full diagnosis</a></div></div>' +
      '<p class="mt-4 text-[0.78rem] text-[#9FB3BB]">A guide, not a diagnosis. The inspection decides the final work.</p>';
    lucide.createIcons();
  }
  function renderFinder() { renderSymptoms(); renderResult(); }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-system]');
    if (t && t.closest('#finder-systems')) {
      state.system = t.getAttribute('data-system');
      renderSystems(); renderSymptoms(); lucide.createIcons();
      return;
    }
    if (e.target.closest('[data-add-all]')) {
      var r = E.fromSymptoms(state.picked);
      Store.addMany(r.services);
      Store.saveDraft({ symptoms: state.picked });
      return;
    }
    if (e.target.closest('[data-open-diagnose]')) { Store.saveDraft({ symptoms: state.picked }); }
  });
  document.addEventListener('change', function (e) {
    var cb = e.target.closest('#finder-symptoms input[type="checkbox"]');
    if (!cb) return;
    if (cb.checked && state.picked.indexOf(cb.value) === -1) state.picked.push(cb.value);
    if (!cb.checked) state.picked = state.picked.filter(function (x) { return x !== cb.value; });
    renderFinder();
    var again = document.querySelector('#finder-symptoms input[value="' + cb.value + '"]');
    if (again) again.focus();
  });

  /* ---------- services grid ---------- */
  var homeFilter = 'all';
  function renderServices() {
    var chips = [{ id: 'all', label: 'All' }].concat(DATA.systems);
    $('#home-svc-filters').innerHTML = chips.map(function (c) {
      return '<button type="button" class="chip chip-btn" data-home-filter="' + c.id + '" aria-pressed="' + (homeFilter === c.id) + '">' + esc(c.label) + '</button>';
    }).join('');
    var list = DATA.services.filter(function (s) { return homeFilter === 'all' || s.system === homeFilter; })
      .sort(function (a, b) { return b.popular - a.popular; }).slice(0, homeFilter === 'all' ? 12 : 6);
    $('#home-services').innerHTML = list.map(function (s) { return renderServiceCard(s); }).join('');
    Shell.observe($('#home-services'));
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-home-filter]');
    if (!t) return;
    homeFilter = t.getAttribute('data-home-filter');
    renderServices();
  });

  /* ---------- packages strip ---------- */
  function renderPackages() {
    $('#home-packages').innerHTML = DATA.packages.map(function (p, i) {
      return '<article class="reveal reveal-d' + i + ' relative flex flex-col rounded-2xl border ' + (p.popular ? 'border-primary bg-surface shadow-lift' : 'border-line bg-surface') + ' p-6">' +
        (p.popular ? '<span class="absolute -top-3 left-6 chip chip-amber !min-h-[26px] font-semibold">Most booked</span>' : '') +
        '<div class="flex items-baseline justify-between"><h3 class="font-head text-[1.5rem] font-extrabold tracking-tight">' + esc(p.name) + '</h3><span class="font-mono text-[0.74rem] text-muted">every ' + esc(p.km) + '</span></div>' +
        '<p class="mt-1 text-[0.9rem] text-muted">' + esc(p.blurb) + '</p>' +
        '<p class="mt-5 font-mono text-[1.9rem] font-semibold tracking-tight num">' + E.money(p.price) + '<span class="ml-1 text-[0.78rem] font-normal text-muted">sedan, indicative</span></p>' +
        '<ul class="mt-5 grid gap-2 text-[0.9rem]">' + p.items.slice(0, 5).map(function (it) { return '<li class="flex gap-2"><i data-lucide="check" class="mt-0.5 h-4 w-4 flex-none text-primary"></i>' + esc(it) + '</li>'; }).join('') +
        (p.items.length > 5 ? '<li class="pl-6 text-muted">+ ' + (p.items.length - 5) + ' more</li>' : '') + '</ul>' +
        '<div class="mt-auto flex gap-2 pt-6"><a href="/book?package=' + p.id + '" class="btn ' + (p.popular ? 'btn-primary' : 'btn-steel') + ' flex-1">Book ' + esc(p.name) + '</a><a href="/packages#pkg-' + p.id + '" class="btn btn-ghost" aria-label="Details of the ' + esc(p.name) + ' package"><i data-lucide="arrow-right" class="h-4 w-4"></i></a></div></article>';
    }).join('');
  }

  /* ---------- workshop equipment ---------- */
  function renderEquipment() {
    $('#equipment-list').innerHTML = DATA.equipment.map(function (q) {
      return '<li class="reveal flex items-start gap-3 rounded-xl border border-line bg-surface p-3.5"><span class="grid h-9 w-9 flex-none place-items-center rounded-lg bg-surface-3"><i data-lucide="' + q.icon + '" class="h-[18px] w-[18px]"></i></span><span><span class="block text-[0.92rem] font-semibold leading-tight">' + esc(q.name) + '</span><span class="text-[0.8rem] text-muted">' + esc(q.note) + '</span></span></li>';
    }).join('');
  }

  /* ---------- estimate table ---------- */
  function renderTable() {
    var ids = ['brk-04', 'ac-01', 'tyr-01', 'ele-02', 'eng-03', 'sus-05', 'trn-02', 'bdy-03'];
    $('#estimate-table').innerHTML = ids.map(E.service).map(function (s) {
      return '<tr><td><span class="code-tag mr-2">' + esc(s.code) + '</span><a class="font-medium hover:underline" href="/service?id=' + s.id + '">' + esc(s.title) + '</a></td>' +
        '<td class="font-mono num whitespace-nowrap">' + E.range(s.priceFrom, s.priceTo) + '</td><td class="whitespace-nowrap text-muted">' + E.duration(s.minutes) + '</td>' +
        '<td class="text-right"><button type="button" class="btn btn-sm add-toggle" data-add-service="' + s.id + '" data-off="Add" aria-pressed="false"><i data-icon data-lucide="plus" class="h-4 w-4"></i><span data-label>Add</span></button></td></tr>';
    }).join('');
  }

  /* ---------- coverage ---------- */
  function renderCoverage() {
    $('#area-list').innerHTML = CONFIG.pickup.areas.map(function (a) { return '<li class="flex items-center gap-2 text-[0.95rem]"><i data-lucide="map-pin" class="h-4 w-4 text-primary"></i>' + esc(a) + '</li>'; }).join('');
    $('#outside-fee').textContent = 'Outside areas: ' + E.money(CONFIG.fees.pickupOutsideArea) + ' · up to ' + CONFIG.pickup.maxKm + ' km';
    $('#outside-wa').href = Store.waLink('Hi, I am outside your free pickup areas. Can you collect my car from: ');
    $('#area-map').innerHTML = '<svg class="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="M8 70 C 25 60, 30 45, 45 42 S 70 30, 92 20" fill="none" stroke="rgba(143,163,172,.35)" stroke-width=".5" stroke-dasharray="1.5 1.5"/>' +
      '<path d="M30 98 C 38 75, 48 60, 50 48 S 55 22, 52 2" fill="none" stroke="rgba(143,163,172,.35)" stroke-width=".5" stroke-dasharray="1.5 1.5"/>' +
      '<circle cx="50" cy="50" r="30" fill="none" stroke="rgba(240,166,60,.35)" stroke-width=".35"/><circle cx="50" cy="50" r="44" fill="none" stroke="rgba(240,166,60,.18)" stroke-width=".35" stroke-dasharray="1 1.4"/></svg>' +
      DATA.areaPins.map(function (p) { return '<span class="pin" style="left:' + p.x + '%;top:' + p.y + '%"><i></i>' + esc(p.name) + '</span>'; }).join('') +
      '<span class="pin hq" style="left:50%;top:50%"><i></i><b class="font-semibold">' + esc(CONFIG.brandShort) + ' · Tejgaon</b></span>' +
      '<span class="absolute bottom-4 left-4 font-mono text-[0.66rem] tracking-[0.12em] text-[#9FB3BB]">FREE PICKUP RADIUS · ' + CONFIG.pickup.maxKm + ' KM</span>';
  }

  /* ---------- reviews + FAQ ---------- */
  function renderReviews() {
    $('#review-slider').innerHTML = DATA.reviews.map(function (r) {
      var d = new Date(r.date);
      return '<figure class="panel flex w-[86%] flex-col p-6 sm:w-[46%] lg:w-[31.5%]">' + Shell.stars(r.rating) +
        '<blockquote class="mt-4 flex-1 text-[0.98rem] leading-relaxed">“' + esc(r.text) + '”</blockquote>' +
        '<figcaption class="mt-6 border-t border-line pt-4"><p class="font-semibold">' + esc(r.name) + '</p><p class="text-[0.84rem] text-muted">' + esc(r.car) + ' · ' + esc(r.service) + '</p>' +
        '<p class="mt-1 font-mono text-[0.68rem] text-muted">' + d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) + '</p></figcaption></figure>';
    }).join('');
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-slide]');
    if (!b) return;
    var s = $('#review-slider');
    var card = s.firstElementChild;
    s.scrollBy({ left: (card ? card.getBoundingClientRect().width + 16 : 320) * parseInt(b.getAttribute('data-slide'), 10), behavior: 'smooth' });
  });
  function renderFaq() {
    $('#faq-list').innerHTML = DATA.faqs.map(function (f, i) {
      var a = f.a.replace('six months', CONFIG.warranty.labourMonths + ' months').replace('three months', CONFIG.warranty.partsMonths + ' months');
      return '<div class="acc-item"><button class="acc-btn" aria-expanded="' + (i === 0) + '" aria-controls="faq-' + i + '" id="faq-' + i + '-btn"><span>' + esc(f.q) + '</span><span class="acc-icon"><i data-lucide="plus" class="h-4 w-4"></i></span></button>' +
        '<div class="acc-panel' + (i === 0 ? ' is-open' : '') + '" id="faq-' + i + '" role="region" aria-labelledby="faq-' + i + '-btn"><div><p>' + esc(a) + '</p></div></div></div>';
    }).join('');
  }

  /* ---------- init ---------- */
  document.querySelectorAll('[data-config="labourMonths"]').forEach(function (el) { el.textContent = CONFIG.warranty.labourMonths; });
  renderSystems(); renderFinder(); renderServices(); renderPackages(); renderEquipment(); renderTable(); renderCoverage(); renderReviews(); renderFaq();
  Shell.observe();
})();
