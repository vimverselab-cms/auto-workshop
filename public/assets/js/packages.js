/* Packages page: cards, comparison table / stacked cards, mileage suggestion. */
(function () {
  var esc = Store.esc, E = Estimate, $ = function (s) { return document.querySelector(s); };
  var P = DATA.packages;
  var suggested = null;

  function cards() {
    $('#pkg-cards').innerHTML = P.map(function (p, i) {
      var on = suggested === p.id;
      return '<article id="pkg-' + p.id + '" class="reveal reveal-d' + i + ' relative flex scroll-mt-28 flex-col rounded-2xl border bg-surface p-7 transition ' + (p.popular || on ? 'border-primary shadow-lift' : 'border-line') + '">' +
        (on ? '<span class="absolute -top-3 left-7 chip chip-amber !min-h-[26px] font-semibold"><i data-lucide="sparkles" class="h-3.5 w-3.5"></i>Suggested for your mileage</span>' : p.popular ? '<span class="absolute -top-3 left-7 chip chip-amber !min-h-[26px] font-semibold">Most booked</span>' : '') +
        '<div class="flex items-baseline justify-between"><h2 class="font-head text-[1.7rem] font-extrabold tracking-tight">' + esc(p.name) + '</h2><span class="font-mono text-[0.76rem] text-muted">every ' + esc(p.km) + '</span></div>' +
        '<p class="mt-1 text-muted">' + esc(p.blurb) + '</p>' +
        '<p class="mt-6 font-mono text-[2.1rem] font-semibold tracking-tight num">' + E.money(p.price) + '</p><p class="text-[0.8rem] text-muted">Sedan · indicative · parts and labour</p>' +
        '<div class="mt-5 flex flex-wrap gap-2"><span class="chip chip-mono"><i data-lucide="clock" class="h-3.5 w-3.5"></i>' + E.duration(p.minutes) + '</span><span class="chip chip-mono"><i data-lucide="shield-check" class="h-3.5 w-3.5"></i>' + p.warrantyMonths + ' mo warranty</span></div>' +
        '<ul class="mt-6 grid gap-2.5 border-t border-line pt-6 text-[0.93rem]">' + p.items.map(function (it) { return '<li class="flex gap-2.5"><i data-lucide="check" class="mt-0.5 h-4 w-4 flex-none text-primary"></i>' + esc(it) + '</li>'; }).join('') + '</ul>' +
        '<a href="/book?package=' + p.id + '" class="btn ' + (p.popular || on ? 'btn-primary' : 'btn-steel') + ' btn-lg mt-auto w-full !mt-8">Book this package</a></article>';
    }).join('');
  }
  function has(p, item) { return p.items.indexOf(item) !== -1; }
  function table() {
    var mark = function (on) { return on ? '<i data-lucide="check" class="mx-auto h-5 w-5 text-ok" aria-label="Included"></i>' : '<span class="block text-center text-muted" aria-label="Not included">—</span>'; };
    $('#pkg-table').innerHTML = '<thead><tr><th scope="col" class="w-[46%]">Item</th>' + P.map(function (p) { return '<th scope="col" class="text-center">' + esc(p.name) + '<span class="block font-normal normal-case tracking-normal">' + E.money(p.price) + '</span></th>'; }).join('') + '</tr></thead><tbody>' +
      DATA.packageMatrix.map(function (item) { return '<tr><th scope="row" class="!bg-transparent !font-sans !text-[0.92rem] !font-medium !normal-case !tracking-normal !text-ink">' + esc(item) + '</th>' + P.map(function (p) { return '<td>' + mark(has(p, item)) + '</td>'; }).join('') + '</tr>'; }).join('') +
      '<tr><th scope="row" class="!bg-transparent !font-sans !text-[0.92rem] !font-medium !normal-case !tracking-normal !text-ink">Duration</th>' + P.map(function (p) { return '<td class="text-center font-mono text-[0.85rem]">' + E.duration(p.minutes) + '</td>'; }).join('') + '</tr>' +
      '<tr><th scope="row" class="!bg-transparent !font-sans !text-[0.92rem] !font-medium !normal-case !tracking-normal !text-ink">Warranty</th>' + P.map(function (p) { return '<td class="text-center font-mono text-[0.85rem]">' + p.warrantyMonths + ' months</td>'; }).join('') + '</tr>' +
      '<tr><td></td>' + P.map(function (p) { return '<td class="text-center"><a class="btn btn-sm ' + (p.popular ? 'btn-primary' : 'btn-ghost') + '" href="/book?package=' + p.id + '">Book</a></td>'; }).join('') + '</tr></tbody>';
    $('#pkg-stacked').innerHTML = P.map(function (p) {
      return '<details class="panel p-5"' + (p.popular ? ' open' : '') + '><summary class="flex cursor-pointer list-none items-center justify-between gap-3"><span><span class="font-head text-[1.25rem] font-bold">' + esc(p.name) + '</span> <span class="font-mono text-[0.8rem] text-muted">' + esc(p.km) + '</span></span><span class="font-mono font-semibold num">' + E.money(p.price) + '</span></summary>' +
        '<ul class="mt-4 grid gap-2 border-t border-line pt-4 text-[0.9rem]">' + DATA.packageMatrix.map(function (item) { var on = has(p, item); return '<li class="flex items-center gap-2 ' + (on ? '' : 'text-muted line-through decoration-line') + '"><i data-lucide="' + (on ? 'check' : 'minus') + '" class="h-4 w-4 flex-none ' + (on ? 'text-ok' : '') + '"></i>' + esc(item) + '</li>'; }).join('') + '</ul>' +
        '<a class="btn btn-primary btn-block mt-5" href="/book?package=' + p.id + '">Book ' + esc(p.name) + '</a></details>';
    }).join('');
  }

  $('#km-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var input = $('#km-input');
    var km = parseInt(String(input.value).replace(/[^\d]/g, ''), 10);
    var out = $('#km-result');
    if (!km || km < 100 || km > 999999) {
      input.setAttribute('aria-invalid', 'true');
      out.innerHTML = '<span class="text-danger">Enter the odometer reading in km, for example 86500.</span>';
      return;
    }
    input.removeAttribute('aria-invalid');
    input.value = km.toLocaleString('en-IN');
    suggested = km % 40000 >= 36000 || km % 40000 < 2000 ? 'full' : km % 10000 >= 8000 || km % 10000 < 2000 ? 'standard' : 'basic';
    var p = P.find(function (x) { return x.id === suggested; });
    out.innerHTML = '<strong class="text-ink">Suggestion: ' + esc(p.name) + '.</strong> At ' + km.toLocaleString('en-IN') + ' km you are near a ' + esc(p.km) + ' interval. This is a rule-of-thumb suggestion; your service book and our inspection come first.';
    Store.saveVehicle({ mileage: String(km) });
    cards(); Shell.observe($('#pkg-cards'));
    var el = document.getElementById('pkg-' + suggested);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  if (Store.vehicle.mileage) $('#km-input').value = Number(Store.vehicle.mileage).toLocaleString('en-IN');
  cards(); table(); Shell.observe();
  if (location.hash && /^#pkg-/.test(location.hash)) { var t = document.querySelector(location.hash.replace(/[^#\w-]/g, '')); if (t) setTimeout(function () { t.scrollIntoView({ block: 'center' }); }, 80); }
})();
