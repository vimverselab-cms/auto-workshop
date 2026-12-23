/* Service detail page: reads ?id=, renders spec strip, includes, symptoms, models, FAQ, sticky estimate card. */
(function () {
  var esc = Store.esc, E = Estimate, $ = function (s) { return document.querySelector(s); };
  var id = (Store.param('id') || '').toLowerCase();
  var s = E.service(id);
  var root = $('#svc-root');

  if (!s) {
    root.innerHTML = '<section class="section"><div class="container-x max-w-[640px] text-center"><span class="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-surface-3"><i data-lucide="wrench" class="h-7 w-7"></i></span>' +
      '<p class="eyebrow mt-6 justify-center">Service not found</p><h1 class="h-section mt-3">We could not find that service.</h1>' +
      '<p class="lede mx-auto mt-4">The link may be old or mistyped. Browse the catalogue or tell us the symptom and we will point you to the right job.</p>' +
      '<div class="mt-8 flex flex-wrap justify-center gap-3"><a href="/services" class="btn btn-primary">Browse services</a><a href="/diagnose" class="btn btn-ghost">Symptom finder</a></div></div></section>';
    $('#sticky-bar').remove();
    document.body.classList.remove('has-sticky-bar');
    document.title = 'Service not found · ' + CONFIG.brandName;
    renderRelated(DATA.services.slice(0, 3));
    lucide.createIcons();
    return;
  }

  Store.pushRecent(s.id);
  document.title = s.code + ' ' + s.title + ' · ' + CONFIG.brandName;
  var md = document.querySelector('meta[name="description"]');
  if (md) md.setAttribute('content', s.summary);
  var sys = DATA.systems.find(function (x) { return x.id === s.system; });
  var symptomsFor = DATA.symptoms.filter(function (sy) {
    return sy.likely.some(function (cid) { return DATA.causes[cid] && DATA.causes[cid].services.indexOf(s.id) !== -1; });
  });
  var vehicle = Store.vehicle;
  var est = E.compute({ services: [s.id], vehicle: vehicle });
  var vf = E.vehicleFactor(vehicle);
  var vLabel = vehicle.brand && vehicle.model ? (DATA.brands.find(function (b) { return b.id === vehicle.brand; }).name + ' ' + vehicle.model) : '';

  var spec = [
    ['Code', s.code], ['System', sys.label], ['Duration', E.duration(s.minutes)],
    ['Warranty', s.warrantyMonths ? s.warrantyMonths + ' months' : 'Report only'], ['Range', E.range(s.priceFrom, s.priceTo)]
  ];

  root.innerHTML =
    '<section class="relative overflow-hidden border-b border-line pb-12 pt-8">' +
    '<div class="pointer-events-none absolute inset-0 blueprint blueprint-fade" aria-hidden="true"></div>' +
    '<div class="container-x relative">' +
    '<nav aria-label="Breadcrumb" class="flex flex-wrap items-center gap-2 text-[0.85rem] text-muted"><a href="/" class="hover:text-ink">Home</a><i data-lucide="chevron-right" class="h-3.5 w-3.5"></i><a href="/services" class="hover:text-ink">Services</a><i data-lucide="chevron-right" class="h-3.5 w-3.5"></i><a href="/services?system=' + sys.id + '" class="hover:text-ink">' + esc(sys.label) + '</a><i data-lucide="chevron-right" class="h-3.5 w-3.5"></i><span class="text-ink" aria-current="page">' + esc(s.code) + '</span></nav>' +
    '<div class="mt-6 grid gap-10 lg:grid-cols-[1fr_380px]">' +
    '<div>' +
    '<div class="flex flex-wrap items-center gap-2"><span class="code-tag">' + esc(s.code) + '</span><span class="chip">' + esc(s.titleBn) + '</span>' + (s.popular > 80 ? '<span class="chip chip-amber">Frequently booked</span>' : '') + '</div>' +
    '<h1 class="h-display mt-4 !text-[clamp(2.1rem,1.3rem+3vw,3.6rem)]">' + esc(s.title) + '</h1>' +
    '<p class="lede mt-5">' + esc(s.summary) + '</p>' +
    '<div class="mt-8 overflow-hidden rounded-2xl border border-line">' + Shell.imgTag(s.image, s.title, 1200, 680, 'aspect-[16/9] w-full object-cover', true) + '</div>' +
    '<dl class="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-5">' + spec.map(function (p) {
      return '<div class="bg-surface p-4"><dt class="font-mono text-[0.64rem] uppercase tracking-[0.14em] text-muted">' + p[0] + '</dt><dd class="mt-1 font-mono text-[0.92rem] font-semibold num">' + esc(p[1]) + '</dd></div>';
    }).join('') + '</dl>' +
    '<div class="mt-10" role="tablist" aria-label="Service details"><div class="tab-list">' +
    tab('inc', 'What is included', true) + tab('when', 'When you need this') + tab('models', 'Compatible models') + tab('faq', 'FAQ') + '</div></div>' +
    panel('inc', true, '<div class="grid gap-6 sm:grid-cols-2"><div><h3 class="h-card">Included</h3><ul class="mt-4 grid gap-2.5">' + s.includes.map(function (x) { return '<li class="flex gap-2.5"><i data-lucide="check" class="mt-1 h-4 w-4 flex-none text-ok"></i><span>' + esc(x) + '</span></li>'; }).join('') + '</ul>' +
      '<p class="mt-4 text-[0.85rem] text-muted">' + (s.partsIncluded ? 'Parts are included in the range.' : 'This is a labour or report-only service; parts are quoted separately if needed.') + '</p></div>' +
      '<div><h3 class="h-card">Not included</h3><ul class="mt-4 grid gap-2.5">' + s.excludes.map(function (x) { return '<li class="flex gap-2.5 text-muted"><i data-lucide="minus" class="mt-1 h-4 w-4 flex-none"></i><span>' + esc(x) + '</span></li>'; }).join('') + '</ul></div></div>') +
    panel('when', false, symptomsFor.length ? '<p class="text-muted">These symptoms usually point to this job. Tap one to check it in the symptom finder.</p><div class="mt-4 flex flex-wrap gap-2">' + symptomsFor.map(function (sy) {
      return '<a class="chip chip-btn" href="/diagnose?system=' + sy.system + '&symptom=' + sy.id + '"><span class="sev sev-' + sy.severity + '">' + sy.severity + '</span>' + esc(sy.label) + '</a>';
    }).join('') + '</div>' : '<p class="text-muted">This is a scheduled or on-request service rather than a symptom fix.</p>') +
    panel('models', false, '<ul class="grid gap-2 sm:grid-cols-2">' + s.compatible.map(function (m) { return '<li class="flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2.5"><i data-lucide="car" class="h-4 w-4 text-muted"></i>' + esc(m) + '</li>'; }).join('') + '</ul><p class="mt-4 text-[0.85rem] text-muted">Your model is not listed? Ask on WhatsApp; we work on most Japanese, Korean and Malaysian cars.</p>') +
    panel('faq', false, s.faq.map(function (f, i) {
      return '<div class="acc-item"><button class="acc-btn" aria-expanded="false" aria-controls="sf-' + i + '" id="sf-' + i + '-b"><span>' + esc(f.q) + '</span><span class="acc-icon"><i data-lucide="plus" class="h-4 w-4"></i></span></button><div class="acc-panel" id="sf-' + i + '" role="region" aria-labelledby="sf-' + i + '-b"><div><p>' + esc(f.a) + '</p></div></div></div>';
    }).join('')) +
    '</div>' +
    '<aside class="lg:sticky lg:top-24 lg:self-start">' +
    '<div class="panel ticked p-6 shadow-lift">' +
    '<p class="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-muted">Your estimate · indicative</p>' +
    '<p class="mt-2 font-mono text-[1.75rem] font-semibold tracking-tight num">' + E.range(est.servicesFrom, est.servicesTo) + '</p>' +
    '<p class="mt-1 text-[0.85rem] text-muted">' + (vLabel ? 'Adjusted for your ' + esc(vLabel) + (vf.cls ? ' (' + esc(DATA.vehicleClasses[vf.cls].label.toLowerCase()) + ')' : '') : 'For a typical sedan. Add your car on the booking page for a closer range.') + '</p>' +
    '<ul class="mt-5 grid gap-2 border-t border-line pt-5 text-[0.88rem]">' +
    '<li class="flex justify-between gap-3"><span class="text-muted">Labour share (est.)</span><span class="font-mono num">' + E.money(est.lines[0].labour) + '</span></li>' +
    '<li class="flex justify-between gap-3"><span class="text-muted">Inspection fee</span><span class="font-mono num">' + E.money(CONFIG.fees.inspection) + '</span></li>' +
    '<li class="text-[0.78rem] text-muted">The inspection fee is adjusted against the repair when you approve it.</li></ul>' +
    '<div class="mt-6 grid gap-2">' +
    '<button type="button" class="btn btn-lg add-toggle" data-add-service="' + s.id + '" aria-pressed="false" data-off="Add to my estimate"><i data-icon data-lucide="plus" class="h-5 w-5"></i><span data-label>Add to my estimate</span></button>' +
    '<a href="/book?service=' + s.id + '" class="btn btn-primary btn-lg">Book this service</a>' +
    '<a href="' + esc(Store.waLink('Hi, I have a question about ' + s.code + ' ' + s.title + '.')) + '" target="_blank" rel="noopener" class="btn btn-wa"><i data-lucide="message-circle" class="h-4 w-4"></i>Ask on WhatsApp</a></div>' +
    '<p class="mt-4 flex items-center gap-2 text-[0.8rem] text-muted"><i data-lucide="shield-check" class="h-4 w-4"></i>' + (s.warrantyMonths ? s.warrantyMonths + '-month warranty · ' : '') + 'nothing is charged online</p>' +
    '</div></aside></div></div></section>';

  function tab(key, label, on) { return '<button type="button" class="tab" role="tab" data-tab id="t-' + key + '" aria-controls="p-' + key + '" aria-selected="' + !!on + '" tabindex="' + (on ? 0 : -1) + '">' + label + '</button>'; }
  function panel(key, on, html) { return '<div class="tab-panel mt-6" role="tabpanel" id="p-' + key + '" aria-labelledby="t-' + key + '"' + (on ? '' : ' hidden') + '>' + html + '</div>'; }

  var related = DATA.services.filter(function (x) { return x.system === s.system && x.id !== s.id; });
  if (related.length < 3) related = related.concat(DATA.services.filter(function (x) { return x.system !== s.system && x.id !== s.id; }).sort(function (a, b) { return b.popular - a.popular; })).slice(0, 3);
  renderRelated(related.slice(0, 3));

  $('#sticky-book').href = '/book?service=' + s.id;
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-sticky-add]')) { Store.addService(s.id); }
  });

  function renderRelated(list) {
    $('#related').innerHTML = list.map(function (x) { return renderServiceCard(x); }).join('');
    Shell.observe($('#related'));
  }
  Shell.observe();
})();
