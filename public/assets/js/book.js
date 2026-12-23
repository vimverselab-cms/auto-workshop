/* =========================================================================
   Booking: vehicle -> work -> handover -> review, one error box, reference ID,
   WhatsApp message, success screen, printable estimate sheet, draft resume.
   ========================================================================= */
(function () {
  var esc = Store.esc, E = Estimate, $ = function (s) { return document.querySelector(s); };
  var form = $('#book-form');
  var step = 1;
  var LAST = 4;
  var FUEL = { petrol: 'Petrol', octane: 'Octane', diesel: 'Diesel', hybrid: 'Hybrid', cng: 'CNG' };
  var TRANS = { auto: 'Auto', cvt: 'CVT', manual: 'Manual' };

  /* ---------- prefill from URL and draft ---------- */
  var qs = Store.param('service'), qp = Store.param('package');
  if (qs && E.service(qs)) Store.saveDraft({ services: Store.draft.services.indexOf(qs) === -1 ? Store.draft.services.concat(qs) : Store.draft.services });
  if (qp && DATA.packages.some(function (p) { return p.id === qp; })) Store.setPackage(qp);
  var saved = Store.draft.booking || {};

  /* ---------- selects ---------- */
  function fillBrands() {
    $('#v-brand').innerHTML = '<option value="">Select brand</option>' + DATA.brands.map(function (b) { return '<option value="' + b.id + '">' + esc(b.name) + '</option>'; }).join('');
  }
  function fillModels(brandId, selected) {
    var b = DATA.brands.find(function (x) { return x.id === brandId; });
    var sel = $('#v-model');
    sel.disabled = !b;
    sel.innerHTML = '<option value="">' + (b ? 'Select model' : 'Select a brand first') + '</option>' + (b ? b.models.map(function (m) { return '<option value="' + esc(m.name) + '"' + (m.name === selected ? ' selected' : '') + '>' + esc(m.name) + ' · ' + esc(DATA.vehicleClasses[m.cls].label) + '</option>'; }).join('') : '');
  }
  function fillYears() {
    var y = new Date().getFullYear(), html = '<option value="">Select year</option>';
    for (var i = y; i >= y - 30; i--) html += '<option value="' + i + '">' + i + '</option>';
    $('#v-year').innerHTML = html;
  }
  function fillDistricts() {
    $('#c-district').innerHTML = DATA.districts.map(function (d) { return '<option value="' + esc(d) + '">' + esc(d) + '</option>'; }).join('');
  }
  function fillAreas() {
    $('#c-area').innerHTML = '<option value="">Select area</option>' + CONFIG.pickup.areas.map(function (a) { return '<option value="' + esc(a) + '">' + esc(a) + ' · free pickup</option>'; }).join('') + '<option value="__other">Other area (fee applies)</option>';
  }
  function fillAddSelect() {
    var list = DATA.services.filter(function (s) { return Store.draft.services.indexOf(s.id) === -1; });
    $('#bk-add').innerHTML = '<option value="">Choose a service to add…</option>' + DATA.systems.map(function (sys) {
      var items = list.filter(function (s) { return s.system === sys.id; });
      return items.length ? '<optgroup label="' + esc(sys.label) + '">' + items.map(function (s) { return '<option value="' + s.id + '">' + esc(s.code + ' · ' + s.title) + '</option>'; }).join('') + '</optgroup>' : '';
    }).join('') + '<optgroup label="Packages">' + DATA.packages.filter(function (p) { return p.id !== Store.draft.packageId; }).map(function (p) { return '<option value="pkg:' + p.id + '">' + esc(p.name + ' package · ' + p.km) + '</option>'; }).join('') + '</optgroup>';
  }

  /* dates: next N days, closed weekdays removed; today only if a slot can still start */
  function dateOptions() {
    var out = [], now = new Date();
    for (var i = 0; i <= CONFIG.bookingDaysAhead; i++) {
      var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
      if (CONFIG.closedWeekdays.indexOf(d.getDay()) !== -1) continue;
      if (i === 0 && !slotsFor(d).some(function (s) { return !s.disabled; })) continue;
      out.push(d);
    }
    return out;
  }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function niceDate(isoStr) {
    var p = isoStr.split('-');
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  }
  function slotsFor(d) {
    var now = new Date();
    var today = iso(d) === iso(now);
    return CONFIG.slots.map(function (s) {
      var startHour = parseInt(s.label, 10);
      return { id: s.id, label: s.label, disabled: today && now.getHours() + 1 >= startHour };
    });
  }
  function fillDates() {
    var opts = dateOptions();
    $('#c-date').innerHTML = '<option value="">Select date</option>' + opts.map(function (d, i) { return '<option value="' + iso(d) + '">' + (i === 0 && iso(d) === iso(new Date()) ? 'Today, ' : '') + d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) + '</option>'; }).join('');
  }
  function fillSlots(selected) {
    var v = $('#c-date').value;
    var p = v ? v.split('-') : null;
    var list = p ? slotsFor(new Date(+p[0], +p[1] - 1, +p[2])) : CONFIG.slots.map(function (s) { return { id: s.id, label: s.label, disabled: false }; });
    $('#slot-group').innerHTML = list.map(function (s) {
      return '<label class="radio-card !p-3 justify-center text-center"><input type="radio" name="slot" value="' + s.id + '"' + (s.id === selected && !s.disabled ? ' checked' : '') + (s.disabled ? ' disabled' : '') + '><span class="font-mono text-[0.9rem] font-semibold">' + esc(s.label) + '</span></label>';
    }).join('');
    if (list.every(function (s) { return s.disabled; })) $('#slot-group').insertAdjacentHTML('beforeend', '<p class="col-span-3 text-[0.8rem] text-danger">No slots left on this date.</p>');
  }

  /* ---------- reading the form ---------- */
  function val(id) { var el = document.getElementById(id); return el ? String(el.value || '').trim() : ''; }
  function data() {
    var handover = (form.querySelector('input[name="handover"]:checked') || {}).value || 'pickup';
    var areaSel = val('c-area');
    return {
      vehicle: { brand: val('v-brand'), model: val('v-model'), year: val('v-year'), fuel: val('v-fuel'), transmission: val('v-trans'), mileage: val('v-mileage').replace(/[^\d]/g, ''), reg: val('v-reg') },
      services: Store.draft.services.slice(), packageId: Store.draft.packageId,
      inspectionOnly: $('#bk-inspection').checked, notes: val('bk-notes'),
      handover: handover, name: val('c-name'), phone: val('c-phone').replace(/[\s-]/g, ''),
      district: val('c-district'), area: areaSel === '__other' ? val('c-area-other') : areaSel, areaIsOther: areaSel === '__other',
      address: val('c-address'), landmark: val('c-landmark'),
      date: val('c-date'), slot: (form.querySelector('input[name="slot"]:checked') || {}).value || '',
      express: $('#bk-express').checked, ack: $('#bk-ack').checked
    };
  }
  function estimate(d) {
    return E.compute({
      services: d.inspectionOnly ? [] : d.services, packageId: d.inspectionOnly ? null : d.packageId,
      vehicle: d.vehicle, area: d.areaIsOther ? '__outside' : d.area, handover: d.handover, express: d.express
    });
  }

  /* ---------- validation ---------- */
  function validate(n, d) {
    var errs = [];
    var need = function (cond, id, msg) { if (!cond) errs.push({ id: id, msg: msg }); };
    if (n === 1) {
      need(d.vehicle.brand, 'v-brand', 'Choose your car brand.');
      need(d.vehicle.model, 'v-model', 'Choose your car model.');
      need(d.vehicle.year, 'v-year', 'Choose the year.');
      need(/^\d{2,7}$/.test(d.vehicle.mileage) && +d.vehicle.mileage <= 999999, 'v-mileage', 'Enter the mileage in km, numbers only.');
      need(d.vehicle.fuel, 'v-fuel', 'Choose the fuel type.');
      need(d.vehicle.transmission, 'v-trans', 'Choose the transmission.');
    }
    if (n === 2) {
      need(d.inspectionOnly || d.services.length || d.packageId, 'bk-add', 'Add at least one service or package, or tick “Not sure, inspection only”.');
    }
    if (n === 3) {
      need(d.name.length >= 2, 'c-name', 'Enter your name.');
      need(/^(\+?880|0)1[3-9]\d{8}$/.test(d.phone), 'c-phone', 'Enter a valid Bangladeshi mobile number, for example 01712345678.');
      if (d.handover === 'pickup') {
        need(d.area, d.areaIsOther ? 'c-area-other' : 'c-area', d.areaIsOther ? 'Type your area name.' : 'Choose your pickup area.');
        need(d.address.length >= 6, 'c-address', 'Enter the full pickup address.');
      }
      need(d.date, 'c-date', 'Choose a preferred date.');
      if (d.date) {
        var p = d.date.split('-'), chosen = new Date(+p[0], +p[1] - 1, +p[2]);
        var today = new Date(); today.setHours(0, 0, 0, 0);
        need(chosen >= today, 'c-date', 'That date has passed. Choose another.');
        need(CONFIG.closedWeekdays.indexOf(chosen.getDay()) === -1, 'c-date', 'The workshop is closed on that day.');
      }
      need(d.slot, 'slot-group', 'Choose a time slot.');
      if (d.slot && d.date) {
        var pp = d.date.split('-');
        var slot = slotsFor(new Date(+pp[0], +pp[1] - 1, +pp[2])).find(function (s) { return s.id === d.slot; });
        need(slot && !slot.disabled, 'slot-group', 'That slot has already started today. Choose a later slot or date.');
      }
    }
    if (n === 4) need(d.ack, 'bk-ack', 'Please confirm you understand the estimate is indicative.');
    return errs;
  }
  function showErrors(errs) {
    form.querySelectorAll('[aria-invalid]').forEach(function (el) { el.removeAttribute('aria-invalid'); });
    var box = $('#bk-errors');
    if (!errs.length) { box.innerHTML = ''; return; }
    errs.forEach(function (e) { var el = document.getElementById(e.id); if (el) el.setAttribute('aria-invalid', 'true'); });
    box.innerHTML = '<div class="error-box" role="alert"><p class="flex items-center gap-2 font-semibold"><i data-lucide="alert-triangle" class="h-5 w-5 text-danger"></i>Please check ' + (errs.length === 1 ? 'one thing' : errs.length + ' things') + '</p><ul>' +
      errs.map(function (e) { return '<li><a class="underline underline-offset-2" href="#' + e.id + '" data-focus="' + e.id + '">' + esc(e.msg) + '</a></li>'; }).join('') + '</ul></div>';
    lucide.createIcons();
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    box.focus({ preventScroll: true });
  }

  /* ---------- rendering ---------- */
  function goto(n) {
    step = n;
    document.querySelectorAll('.bk-step').forEach(function (fs) { fs.hidden = +fs.getAttribute('data-step') !== n; });
    document.querySelectorAll('#bk-stepper li').forEach(function (li, i) { li.classList.toggle('is-done', i + 1 < n); li.classList.toggle('is-current', i + 1 === n); });
    $('#bk-back').hidden = n === 1;
    $('#bk-next').hidden = n === LAST;
    $('#bk-send').hidden = n !== LAST;
    if (n === 2) renderWork();
    if (n === 4) renderReview();
    renderSummary();
    var top = $('#booking-flow');
    if (top.getBoundingClientRect().top < 0) top.scrollIntoView({ behavior: 'smooth', block: 'start' });
    var first = document.querySelector('.bk-step[data-step="' + n + '"] input, .bk-step[data-step="' + n + '"] select');
    if (first && n > 1) setTimeout(function () { first.focus({ preventScroll: true }); }, 250);
  }

  function renderWork() {
    var d = data();
    var chips = Store.draft.services.map(function (id) {
      var s = E.service(id);
      return '<span class="chip chip-amber !pr-1.5"><span class="font-mono text-[0.72rem]">' + esc(s.code) + '</span>' + esc(s.title) + '<button type="button" class="ml-1 grid h-7 w-7 place-items-center rounded-full hover:bg-black/10" data-remove-service="' + id + '" aria-label="Remove ' + esc(s.title) + '"><i data-lucide="x" class="h-3.5 w-3.5"></i></button></span>';
    });
    if (Store.draft.packageId) {
      var p = DATA.packages.find(function (x) { return x.id === Store.draft.packageId; });
      chips.unshift('<span class="chip chip-amber !pr-1.5"><i data-lucide="package" class="h-3.5 w-3.5"></i>' + esc(p.name) + ' package · ' + esc(p.km) + '<button type="button" class="ml-1 grid h-7 w-7 place-items-center rounded-full hover:bg-black/10" data-remove-package aria-label="Remove package"><i data-lucide="x" class="h-3.5 w-3.5"></i></button></span>');
    }
    $('#bk-chips').innerHTML = chips.length ? chips.join('') : '<p class="text-[0.92rem] text-muted">No services yet. Add one below, pick a <a class="font-semibold text-ink underline underline-offset-4" href="/packages">package</a>, or choose inspection only.</p>';
    $('#bk-chips').classList.toggle('opacity-50', d.inspectionOnly);
    var syms = Store.draft.symptoms.map(function (id) { return DATA.symptoms.find(function (s) { return s.id === id; }).label; });
    $('#bk-symptoms').innerHTML = syms.length ? '<p class="font-semibold">Symptoms from the finder</p><ul class="mt-2 list-disc pl-5 text-muted">' + syms.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>' :
      '<p class="font-semibold">No symptoms selected</p><p class="mt-1 text-muted">Describe the problem in notes, or use the <a class="font-semibold text-ink underline underline-offset-4" href="/diagnose">symptom finder</a>.</p>';
    fillAddSelect();
    lucide.createIcons();
  }

  function renderSummary() {
    var d = data();
    var est = estimate(d);
    var box = $('#bk-summary');
    var v = d.vehicle;
    var brand = DATA.brands.find(function (b) { return b.id === v.brand; });
    var lines = d.inspectionOnly ? '<li class="flex justify-between gap-3"><span>Inspection only</span><span class="font-mono num">—</span></li>' :
      (est.packageLine ? '<li class="flex justify-between gap-3"><span>' + esc(est.packageLine.title) + '</span><span class="font-mono num whitespace-nowrap">' + E.range(est.packageLine.from, est.packageLine.to) + '</span></li>' : '') +
      est.lines.map(function (l) { return '<li class="flex justify-between gap-3"><span><span class="font-mono text-[0.72rem] text-muted">' + esc(l.code) + '</span> ' + esc(l.title) + '</span><span class="font-mono num whitespace-nowrap">' + E.range(l.from, l.to) + '</span></li>'; }).join('');
    box.innerHTML =
      (brand && v.model ? '<p class="flex items-center gap-2 text-[0.88rem] font-semibold"><i data-lucide="car" class="h-4 w-4"></i>' + esc(brand.name + ' ' + v.model + (v.year ? ' ' + v.year : '')) + '</p>' : '<p class="text-[0.86rem] text-muted">Add your car in step 1 for a closer range.</p>') +
      (est.empty && !d.inspectionOnly ? '<p class="mt-4 rounded-xl border border-dashed border-line p-4 text-[0.88rem] text-muted">Your estimate is empty. Add a service in step 2 or browse <a class="font-semibold text-ink underline underline-offset-4" href="/services">services</a>.</p>' :
        '<ul class="mt-4 grid gap-2.5 text-[0.88rem]">' + lines + '</ul>') +
      '<ul class="mt-4 grid gap-2 border-t border-line pt-4 text-[0.85rem]">' + est.fees.map(function (f) { return '<li class="flex justify-between gap-3"><span class="text-muted">' + esc(f.label) + '</span><span class="font-mono num">' + E.money(f.amount) + '</span></li>'; }).join('') + '</ul>' +
      '<div class="mt-4 rounded-xl bg-surface-2 p-4"><p class="font-mono text-[0.64rem] uppercase tracking-[0.14em] text-muted">Estimated total · final bill after inspection</p><p class="mt-1 font-mono text-[1.45rem] font-semibold num">' + E.range(est.totalFrom, est.totalTo) + '</p>' +
      (est.minutes ? '<p class="mt-1 text-[0.8rem] text-muted">Workshop time about ' + E.duration(est.minutes) + ' (not a completion promise)</p>' : '') + '</div>';
    lucide.createIcons();
  }

  function renderReview() {
    var d = data();
    var est = estimate(d);
    var brand = DATA.brands.find(function (b) { return b.id === d.vehicle.brand; });
    var row = function (k, v) { return '<div class="flex justify-between gap-4 py-2"><dt class="text-muted">' + k + '</dt><dd class="text-right font-medium">' + v + '</dd></div>'; };
    var slot = CONFIG.slots.find(function (s) { return s.id === d.slot; });
    $('#bk-review').innerHTML =
      '<div class="rounded-2xl border border-line bg-surface p-5"><div class="flex items-center justify-between"><p class="font-semibold">Vehicle</p><button type="button" class="text-[0.85rem] font-semibold underline underline-offset-4" data-goto="1">Edit</button></div><dl class="mt-2 divide-y divide-line text-[0.92rem]">' +
      row('Car', esc((brand ? brand.name : '') + ' ' + d.vehicle.model + ' ' + d.vehicle.year)) + row('Fuel · gearbox', esc(FUEL[d.vehicle.fuel] + ' · ' + TRANS[d.vehicle.transmission])) + row('Mileage', esc(Number(d.vehicle.mileage).toLocaleString('en-IN') + ' km')) + '</dl></div>' +
      '<div class="rounded-2xl border border-line bg-surface p-5"><div class="flex items-center justify-between"><p class="font-semibold">Work</p><button type="button" class="text-[0.85rem] font-semibold underline underline-offset-4" data-goto="2">Edit</button></div><dl class="mt-2 divide-y divide-line text-[0.92rem]">' +
      (d.inspectionOnly ? row('Inspection only', E.money(CONFIG.fees.inspection)) :
        (est.packageLine ? row(esc(est.packageLine.title), '<span class="font-mono">' + E.range(est.packageLine.from, est.packageLine.to) + '</span>') : '') +
        est.lines.map(function (l) { return row('<span class="font-mono text-[0.75rem]">' + esc(l.code) + '</span> ' + esc(l.title), '<span class="font-mono whitespace-nowrap">' + E.range(l.from, l.to) + '</span>'); }).join('')) +
      est.fees.map(function (f) { return row(esc(f.label) + '<span class="block text-[0.78rem]">' + esc(f.note) + '</span>', '<span class="font-mono">' + E.money(f.amount) + '</span>'); }).join('') + '</dl>' +
      '<div class="mt-3 flex items-end justify-between gap-3 rounded-xl bg-surface-2 p-4"><span class="text-[0.85rem] text-muted">Estimated total<br>final bill after inspection</span><span class="font-mono text-[1.3rem] font-semibold num">' + E.range(est.totalFrom, est.totalTo) + '</span></div></div>' +
      '<div class="rounded-2xl border border-line bg-surface p-5"><div class="flex items-center justify-between"><p class="font-semibold">Handover</p><button type="button" class="text-[0.85rem] font-semibold underline underline-offset-4" data-goto="3">Edit</button></div><dl class="mt-2 divide-y divide-line text-[0.92rem]">' +
      row('Contact', esc(d.name + ' · ' + d.phone)) +
      (d.handover === 'pickup' ? row('Pickup', esc(d.area + ', ' + d.district) + (d.areaIsOther ? ' <span class="chip chip-amber !min-h-[22px] !px-2 !text-[0.7rem]">fee applies</span>' : ' <span class="chip chip-ok !min-h-[22px] !px-2 !text-[0.7rem]">free</span>')) + row('Address', esc(d.address + (d.landmark ? ' · ' + d.landmark : ''))) : row('Drop-off', esc(CONFIG.workshop.address))) +
      row('When', esc(niceDate(d.date) + ', ' + (slot ? slot.label : ''))) + '</dl></div>';
    $('#express-note').textContent = 'Priority bay, subject to parts · ' + E.money(CONFIG.fees.expressSameDay);
    lucide.createIcons();
  }

  function areaNote() {
    var d = data();
    var note = $('#area-fee-note');
    if (!d.area && !d.areaIsOther) { note.className = 'sm:col-span-2 rounded-xl px-4 py-3 text-[0.88rem] bg-surface-2 text-muted'; note.textContent = 'Free pickup covers ' + CONFIG.pickup.areas.length + ' areas. Choose yours to check.'; return; }
    if (d.areaIsOther || !E.isFreeArea(d.area)) {
      note.className = 'sm:col-span-2 rounded-xl px-4 py-3 text-[0.88rem] border border-[color:var(--primary)] bg-[color:color-mix(in_srgb,var(--primary)_10%,transparent)]';
      note.textContent = 'Outside our free areas: a pickup fee of ' + E.money(CONFIG.fees.pickupOutsideArea) + ' applies (up to ' + CONFIG.pickup.maxKm + ' km from the workshop). It is shown in your estimate.';
    } else {
      note.className = 'sm:col-span-2 rounded-xl px-4 py-3 text-[0.88rem] border border-[color:var(--ok)] text-ok';
      note.textContent = d.area + ' is inside our free pickup area.';
    }
  }
  function toggleHandover() {
    var pick = data().handover === 'pickup';
    $('#pickup-fields').hidden = !pick;
    $('#dropoff-info').hidden = pick;
  }

  /* ---------- message ---------- */
  function message(d, ref) {
    var est = estimate(d);
    var brand = DATA.brands.find(function (b) { return b.id === d.vehicle.brand; });
    var slot = CONFIG.slots.find(function (s) { return s.id === d.slot; });
    var work = d.inspectionOnly ? 'Inspection only (not sure what is wrong)' :
      [est.packageLine ? est.packageLine.title : ''].concat(est.lines.map(function (l) { return l.code + ' ' + l.title; })).filter(Boolean).join(' · ');
    var syms = Store.draft.symptoms.map(function (id) { return DATA.symptoms.find(function (s) { return s.id === id; }).label; }).join(', ');
    var fees = est.fees.map(function (f) { return f.label.replace(' fee', '').replace('Pickup outside free areas', 'Pickup fee') + ' ' + E.money(f.amount); }).join(' · ');
    var lines = [
      '🔧 SERVICE BOOKING — Ref: ' + ref,
      '',
      '👤 Customer: ' + d.name + ' · 📞 ' + d.phone,
      d.handover === 'pickup' ? '📍 Area: ' + d.area + ', ' + d.district + ' · Address: ' + d.address + (d.landmark ? ' · Landmark: ' + d.landmark : '') : '📍 Drop-off at workshop',
      '🚗 Vehicle: ' + (brand ? brand.name : '') + ' ' + d.vehicle.model + ' ' + d.vehicle.year + ' · ' + FUEL[d.vehicle.fuel] + ' · ' + TRANS[d.vehicle.transmission] + ' · ' + Number(d.vehicle.mileage).toLocaleString('en-IN') + ' km' + (d.vehicle.reg ? ' · ' + d.vehicle.reg : ''),
      '🧰 Work: ' + work,
      syms ? '🩺 Symptoms: ' + syms : '',
      '🚚 Handover: ' + (d.handover === 'pickup' ? (d.areaIsOther || !E.isFreeArea(d.area) ? 'Pickup (outside free area)' : 'Free pickup') : 'Drop-off') + ' · ' + niceDate(d.date) + ', ' + (slot ? slot.label : ''),
      '💰 Estimate shown: ' + (d.inspectionOnly ? 'inspection only' : E.range(est.servicesFrom, est.servicesTo)) + ' · ' + fees,
      '✅ Estimate acknowledged' + (d.notes ? ' · Notes: ' + d.notes : '')
    ].filter(function (l, i) { return l !== '' || i === 1; });
    var text = lines.join('\n');
    if (text.length > 1800) text = text.slice(0, 1790) + '…';
    return text;
  }

  /* ---------- success + print ---------- */
  function success(d, ref, text) {
    var est = estimate(d);
    $('#booking-flow').hidden = true;
    var s = $('#bk-success');
    s.hidden = false;
    s.innerHTML = '<div class="container-x max-w-[680px] text-center">' +
      '<svg class="check-anim mx-auto" viewBox="0 0 84 84" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="42" cy="42" r="38"/><path d="M26 43l11 11 21-23"/></svg>' +
      '<p class="eyebrow mt-6 justify-center">Booking ready</p><h2 class="h-section mt-3">Press send in WhatsApp to confirm.</h2>' +
      '<p class="lede mx-auto mt-4">We opened WhatsApp with your booking. The workshop replies to confirm the slot. Keep your reference ID for any follow-up.</p>' +
      '<div class="mx-auto mt-8 flex max-w-[420px] items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4"><div class="text-left"><p class="font-mono text-[0.66rem] uppercase tracking-[0.14em] text-muted">Reference ID</p><p class="font-mono text-[1.35rem] font-semibold">' + esc(ref) + '</p></div>' +
      '<button type="button" class="btn btn-ghost btn-sm" data-copy="' + esc(ref) + '"><i data-lucide="copy" class="h-4 w-4"></i>Copy</button></div>' +
      '<p class="mt-4 font-mono text-[0.9rem]">Estimated total ' + E.range(est.totalFrom, est.totalTo) + ' · final bill after inspection</p>' +
      '<div class="mt-8 flex flex-wrap justify-center gap-3"><a class="btn btn-wa btn-lg" href="' + esc(Store.waLink(text)) + '" target="_blank" rel="noopener"><i data-lucide="message-circle" class="h-5 w-5"></i>Open WhatsApp again</a>' +
      '<button type="button" class="btn btn-ghost btn-lg" data-print><i data-lucide="printer" class="h-5 w-5"></i>Print estimate sheet</button>' +
      '<button type="button" class="btn btn-steel btn-lg" data-another><i data-lucide="plus" class="h-5 w-5"></i>Book another</button></div>' +
      '<p class="mt-8 text-[0.85rem] text-muted">Nothing has been charged. If WhatsApp did not open, use the button above or message ' + esc(CONFIG.workshop.phone) + '.</p></div>';
    $('#print-sheet').innerHTML = '<div class="p-6"><h1 class="font-head text-2xl font-bold">' + esc(CONFIG.brandName) + ' · Estimate sheet</h1><p>Reference ' + esc(ref) + ' · ' + new Date().toLocaleString('en-GB') + '</p><pre class="mt-4 whitespace-pre-wrap font-mono text-sm">' + esc(text) + '</pre>' +
      '<p class="mt-4 text-sm">Indicative estimate. The final bill follows inspection and your approval. ' + esc(CONFIG.workshop.address) + ' · ' + esc(CONFIG.workshop.phone) + '</p></div>';
    lucide.createIcons();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------- persistence ---------- */
  function persist() {
    var d = data();
    Store.saveDraft({ notes: d.notes, booking: { name: d.name, phone: d.phone, district: d.district, area: d.areaIsOther ? '__other' : d.area, areaOther: d.areaIsOther ? d.area : '', address: d.address, landmark: d.landmark, handover: d.handover, date: d.date, slot: d.slot, step: step, inspectionOnly: d.inspectionOnly } });
  }
  function restore(b) {
    var v = Store.vehicle;
    $('#v-brand').value = v.brand; fillModels(v.brand, v.model);
    $('#v-year').value = v.year; $('#v-fuel').value = v.fuel; $('#v-trans').value = v.transmission;
    $('#v-mileage').value = v.mileage ? Number(v.mileage).toLocaleString('en-IN') : ''; $('#v-reg').value = v.reg;
    $('#bk-notes').value = Store.draft.notes || '';
    if (!b) return;
    ['name', 'phone', 'address', 'landmark'].forEach(function (k) { if (b[k]) document.getElementById('c-' + k).value = b[k]; });
    if (b.district) $('#c-district').value = b.district;
    if (b.area) { $('#c-area').value = b.area; if (b.area === '__other') { $('#other-area-wrap').hidden = false; $('#c-area-other').value = b.areaOther || ''; } }
    if (b.handover) { var r = form.querySelector('input[name="handover"][value="' + b.handover + '"]'); if (r) r.checked = true; }
    if (b.date && Array.prototype.some.call($('#c-date').options, function (o) { return o.value === b.date; })) $('#c-date').value = b.date;
    $('#bk-inspection').checked = !!b.inspectionOnly;
    fillSlots(b.slot);
  }

  /* ---------- events ---------- */
  $('#bk-next').addEventListener('click', function () {
    var errs = validate(step, data());
    showErrors(errs);
    if (errs.length) return;
    if (step === 1) Store.saveVehicle(data().vehicle);
    persist();
    goto(step + 1);
  });
  $('#bk-back').addEventListener('click', function () { showErrors([]); goto(step - 1); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = data();
    var errs = [];
    for (var n = 1; n <= LAST; n++) { errs = validate(n, d); if (errs.length) { if (n !== step) goto(n); break; } }
    showErrors(errs);
    if (errs.length) return;
    var ref = Store.refId();
    var text = message(d, ref);
    var est = estimate(d);
    if ($('#bk-save').checked) Store.saveVehicle(d.vehicle); else { try { localStorage.removeItem(CONFIG.storageKeys.vehicle); } catch (err) { /* ignore */ } }
    Store.addHistory({ ref: ref, at: new Date().toISOString(), total: E.range(est.totalFrom, est.totalTo), services: d.services, packageId: d.packageId, date: d.date });
    window.open(Store.waLink(text), '_blank', 'noopener');
    var keepContact = $('#bk-save').checked ? { name: d.name, phone: d.phone, district: d.district, address: d.address, landmark: d.landmark } : null;
    Store.clear();
    if (keepContact) Store.saveDraft({ booking: keepContact });
    success(d, ref, text);
  });
  document.addEventListener('click', function (e) {
    var t;
    if ((t = e.target.closest('[data-goto]'))) { goto(+t.getAttribute('data-goto')); return; }
    if ((t = e.target.closest('[data-focus]'))) { e.preventDefault(); var el = document.getElementById(t.getAttribute('data-focus')); if (el) { el.focus(); el.scrollIntoView({ block: 'center' }); } return; }
    if (e.target.closest('[data-remove-package]')) { Store.setPackage(null); return; }
    if (e.target.closest('#bk-add-btn')) {
      var v = $('#bk-add').value;
      if (!v) { $('#bk-add').focus(); return; }
      if (v.indexOf('pkg:') === 0) Store.setPackage(v.slice(4)); else Store.addService(v);
      return;
    }
    if (e.target.closest('[data-print]')) { window.print(); return; }
    if (e.target.closest('[data-another]')) { location.href = '/book'; return; }
    if (e.target.closest('[data-resume-discard]')) { Store.saveDraft({ booking: null }); $('#resume-banner').innerHTML = ''; return; }
    if (e.target.closest('[data-resume]')) { $('#resume-banner').innerHTML = ''; goto(Math.min(saved.step || 1, 3)); }
  });
  form.addEventListener('change', function (e) {
    var id = e.target.id;
    if (id === 'v-brand') fillModels(e.target.value, '');
    if (id === 'c-area') { $('#other-area-wrap').hidden = e.target.value !== '__other'; areaNote(); }
    if (id === 'c-date') fillSlots((form.querySelector('input[name="slot"]:checked') || {}).value);
    if (e.target.name === 'handover') toggleHandover();
    if (id === 'bk-inspection') renderWork();
    if (e.target.getAttribute('aria-invalid')) e.target.removeAttribute('aria-invalid');
    renderSummary();
    if (step === 4) renderReview();
    persist();
  });
  form.addEventListener('input', function (e) {
    if (e.target.id === 'c-area-other') areaNote();
    if (e.target.id === 'v-mileage') { var n = e.target.value.replace(/[^\d]/g, '').slice(0, 7); e.target.value = n ? Number(n).toLocaleString('en-IN') : ''; }
  });
  form.addEventListener('focusout', function () { persist(); });
  Store.onChange(function (d, reason) { if (reason === 'draft' || reason === 'clear') { if (step === 2) renderWork(); renderSummary(); } });

  /* ---------- init ---------- */
  fillBrands(); fillModels('', ''); fillYears(); fillDistricts(); fillAreas(); fillDates(); fillSlots('');
  restore(saved);
  toggleHandover(); areaNote();
  $('#dropoff-address').textContent = CONFIG.workshop.address;
  $('#dropoff-hours').textContent = CONFIG.workshop.hours;
  $('#dropoff-map').href = CONFIG.workshop.mapUrl;
  if (saved && saved.name && saved.step && saved.step > 1) {
    $('#resume-banner').innerHTML = '<div class="flex flex-col gap-3 rounded-2xl border border-[color:var(--primary)] bg-surface p-4 sm:flex-row sm:items-center sm:justify-between"><p class="flex items-center gap-2 text-[0.92rem]"><i data-lucide="history" class="h-5 w-5 text-primary"></i>You have an unfinished booking from earlier. Pick up where you left off?</p>' +
      '<div class="flex gap-2"><button type="button" class="btn btn-primary btn-sm" data-resume>Resume</button><button type="button" class="btn btn-ghost btn-sm" data-resume-discard>Start fresh</button></div></div>';
  }
  if (Store.param('from') === 'diagnose' && (Store.draft.services.length || Store.draft.symptoms.length)) Store.toast('Your diagnosis was added to this booking', { icon: 'stethoscope' });
  goto(1);
  Shell.observe();
})();
