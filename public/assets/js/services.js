/* Service catalogue: filters (system, price band, duration, warranty), search, sort, pagination. */
(function () {
  var esc = Store.esc, E = Estimate, $ = function (s) { return document.querySelector(s); };
  var PAGE = 9;
  var BANDS = [
    { id: 'u5', label: 'Under ৳5,000', test: function (s) { return s.priceFrom < 5000; } },
    { id: '5-15', label: '৳5,000–৳15,000', test: function (s) { return s.priceFrom >= 5000 && s.priceFrom <= 15000; } },
    { id: 'o15', label: 'Over ৳15,000', test: function (s) { return s.priceFrom > 15000; } }
  ];
  var DURS = [
    { id: 'quick', label: 'Up to 1 hour', test: function (s) { return s.minutes <= 60; } },
    { id: 'half', label: '1–3 hours', test: function (s) { return s.minutes > 60 && s.minutes <= 180; } },
    { id: 'long', label: 'Longer than 3 hours', test: function (s) { return s.minutes > 180; } }
  ];
  var initialSystem = Store.param('system');
  var st = {
    q: Store.param('q') || '',
    systems: DATA.systems.some(function (s) { return s.id === initialSystem; }) ? [initialSystem] : [],
    band: '', dur: '', warranty: false, sort: 'popular', shown: PAGE
  };

  function filterBody() {
    var group = function (title, html) { return '<fieldset class="border-b border-line pb-5 mb-5 last:border-0"><legend class="mb-3 font-mono text-[0.7rem] uppercase tracking-[0.14em] text-muted">' + title + '</legend>' + html + '</fieldset>'; };
    var check = function (name, value, label, on, count) {
      return '<label class="flex min-h-[40px] cursor-pointer items-center gap-3 rounded-lg px-2 hover:bg-surface-2"><input type="checkbox" class="h-4 w-4 accent-[var(--primary)]" name="' + name + '" value="' + value + '"' + (on ? ' checked' : '') + '><span class="flex-1 text-[0.92rem]">' + esc(label) + '</span>' + (count !== undefined ? '<span class="font-mono text-[0.72rem] text-muted">' + count + '</span>' : '') + '</label>';
    };
    var radio = function (name, value, label, on) {
      return '<label class="flex min-h-[40px] cursor-pointer items-center gap-3 rounded-lg px-2 hover:bg-surface-2"><input type="radio" class="h-4 w-4 accent-[var(--primary)]" name="' + name + '" value="' + value + '"' + (on ? ' checked' : '') + '><span class="text-[0.92rem]">' + esc(label) + '</span></label>';
    };
    $('#filter-body').innerHTML =
      group('System', DATA.systems.map(function (s) { return check('system', s.id, s.label, st.systems.indexOf(s.id) !== -1, DATA.services.filter(function (x) { return x.system === s.id; }).length); }).join('')) +
      group('Starting price', radio('band', '', 'Any price', !st.band) + BANDS.map(function (b) { return radio('band', b.id, b.label, st.band === b.id); }).join('')) +
      group('Duration', radio('dur', '', 'Any duration', !st.dur) + DURS.map(function (d) { return radio('dur', d.id, d.label, st.dur === d.id); }).join('')) +
      group('Warranty', check('warranty', '1', 'With labour warranty only', st.warranty)) +
      '<button type="button" class="btn btn-ghost btn-sm btn-block" data-reset>Reset filters</button>';
  }

  function results() {
    var q = st.q.trim().toLowerCase();
    var band = BANDS.find(function (b) { return b.id === st.band; });
    var dur = DURS.find(function (d) { return d.id === st.dur; });
    var list = DATA.services.filter(function (s) {
      if (st.systems.length && st.systems.indexOf(s.system) === -1) return false;
      if (band && !band.test(s)) return false;
      if (dur && !dur.test(s)) return false;
      if (st.warranty && !s.warrantyMonths) return false;
      if (q && (s.title + ' ' + s.code + ' ' + s.summary + ' ' + s.titleBn + ' ' + s.system).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
    var sorters = {
      popular: function (a, b) { return b.popular - a.popular; },
      'price-asc': function (a, b) { return a.priceFrom - b.priceFrom; },
      'price-desc': function (a, b) { return b.priceFrom - a.priceFrom; },
      quick: function (a, b) { return a.minutes - b.minutes; }
    };
    return list.sort(sorters[st.sort] || sorters.popular);
  }

  function render() {
    var list = results();
    var shown = list.slice(0, st.shown);
    var chips = [];
    if (st.q) chips.push({ k: 'q', label: '“' + st.q + '”' });
    st.systems.forEach(function (id) { chips.push({ k: 'system', v: id, label: DATA.systems.find(function (s) { return s.id === id; }).label }); });
    if (st.band) chips.push({ k: 'band', label: BANDS.find(function (b) { return b.id === st.band; }).label });
    if (st.dur) chips.push({ k: 'dur', label: DURS.find(function (d) { return d.id === st.dur; }).label });
    if (st.warranty) chips.push({ k: 'warranty', label: 'With warranty' });
    $('#svc-active').innerHTML = chips.map(function (c) {
      return '<button type="button" class="chip chip-btn" data-chip="' + c.k + '"' + (c.v ? ' data-v="' + esc(c.v) + '"' : '') + '><span>' + esc(c.label) + '</span><i data-lucide="x" class="h-3.5 w-3.5"></i><span class="visually-hidden">Remove filter</span></button>';
    }).join('') + (chips.length > 1 ? '<button type="button" class="text-[0.85rem] font-semibold underline underline-offset-4" data-reset>Clear all</button>' : '');
    var badge = $('#filter-badge');
    var n = st.systems.length + (st.band ? 1 : 0) + (st.dur ? 1 : 0) + (st.warranty ? 1 : 0);
    badge.textContent = n ? String(n) : '';
    badge.setAttribute('data-count', String(n));
    $('#svc-count').textContent = list.length ? 'Showing ' + shown.length + ' of ' + list.length + ' service' + (list.length > 1 ? 's' : '') + ' · prices are indicative' : '';
    $('#svc-grid').innerHTML = shown.length ? shown.map(function (s) { return renderServiceCard(s); }).join('') :
      '<div class="col-span-full rounded-2xl border border-dashed border-line bg-surface p-10 text-center"><span class="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-surface-3"><i data-lucide="search-x" class="h-6 w-6"></i></span>' +
      '<h2 class="h-card mt-4">Nothing matches those filters</h2><p class="mx-auto mt-2 max-w-[42ch] text-muted">Try fewer filters, or describe the problem in the symptom finder and we will suggest the right service.</p>' +
      '<div class="mt-5 flex flex-wrap justify-center gap-2"><button type="button" class="btn btn-primary" data-reset>Reset filters</button><a href="/diagnose" class="btn btn-ghost">Open symptom finder</a></div></div>';
    $('#svc-more-wrap').innerHTML = list.length > st.shown ? '<button type="button" class="btn btn-ghost btn-lg" data-more>Show more <span class="font-mono text-[0.8rem] text-muted">(' + (list.length - st.shown) + ')</span></button>' : '';
    Shell.observe($('#svc-grid'));
  }

  function renderRecent() {
    var ids = Store.recent();
    if (!ids.length) return;
    $('#recent-wrap').hidden = false;
    $('#recent-strip').innerHTML = ids.map(E.service).map(function (s) {
      return '<a href="/service?id=' + s.id + '" class="flex w-[260px] flex-none items-center gap-3 rounded-xl border border-line bg-surface p-3 hover:shadow-soft">' + Shell.imgTag(s.image, s.title, 120, 120, 'h-14 w-14 flex-none rounded-lg object-cover') +
        '<span class="min-w-0"><span class="code-tag">' + esc(s.code) + '</span><span class="mt-1 block truncate text-[0.9rem] font-semibold">' + esc(s.title) + '</span></span></a>';
    }).join('');
    Shell.observe($('#recent-strip'));
  }

  function reset() { st.q = ''; st.systems = []; st.band = ''; st.dur = ''; st.warranty = false; st.shown = PAGE; $('#svc-search').value = ''; filterBody(); render(); }

  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.name === 'system') { st.systems = Array.prototype.map.call(document.querySelectorAll('#filter-body input[name="system"]:checked'), function (x) { return x.value; }); }
    else if (t.name === 'band') st.band = t.value;
    else if (t.name === 'dur') st.dur = t.value;
    else if (t.name === 'warranty') st.warranty = t.checked;
    else if (t.id === 'svc-sort') st.sort = t.value;
    else return;
    st.shown = PAGE;
    render();
  });
  var timer;
  $('#svc-search').addEventListener('input', function (e) { clearTimeout(timer); timer = setTimeout(function () { st.q = e.target.value; st.shown = PAGE; render(); }, 160); });
  document.addEventListener('click', function (e) {
    var t;
    if (e.target.closest('[data-reset]')) { reset(); return; }
    if (e.target.closest('[data-more]')) { st.shown += PAGE; render(); return; }
    if ((t = e.target.closest('[data-chip]'))) {
      var k = t.getAttribute('data-chip');
      if (k === 'q') { st.q = ''; $('#svc-search').value = ''; }
      if (k === 'system') st.systems = st.systems.filter(function (x) { return x !== t.getAttribute('data-v'); });
      if (k === 'band') st.band = '';
      if (k === 'dur') st.dur = '';
      if (k === 'warranty') st.warranty = false;
      filterBody(); render();
    }
  });

  $('#svc-search').value = st.q;
  filterBody(); render(); renderRecent();
})();
