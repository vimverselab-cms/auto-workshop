/* =========================================================================
   Site shell: header, mobile menu, footer, WhatsApp bubble, back-to-top,
   theme toggle, overlays, accordions, tabs, reveal, counters, gauges and
   global event delegation. Identical on every page.
   ========================================================================= */
(function () {
  var esc = Store.esc;
  var page = document.body.getAttribute('data-page') || 'index';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var NAV = [
    { href: '/services', label: 'Services', key: 'services' },
    { href: '/packages', label: 'Packages', key: 'packages' },
    { href: '/diagnose', label: 'Diagnose', key: 'diagnose' },
    { href: '/#workshop', label: 'Workshop', key: 'workshop' },
    { href: '/#estimates', label: 'Estimates', key: 'estimates' },
    { href: '/#contact', label: 'Contact', key: 'contact' }
  ];
  var current = { services: 'services', service: 'services', packages: 'packages', diagnose: 'diagnose' }[page];

  function logo(cls) {
    return '<a href="/" class="flex items-center gap-2.5 ' + (cls || '') + '" aria-label="' + esc(CONFIG.brandName) + ' home">' +
      '<img src="/assets/img/logo-light.svg" alt="" width="34" height="34" class="logo-light h-[34px] w-[34px]">' +
      '<img src="/assets/img/logo-dark.svg" alt="" width="34" height="34" class="logo-dark h-[34px] w-[34px]">' +
      '<span class="font-head text-[1.06rem] font-extrabold leading-none tracking-tight">' + esc(CONFIG.brandName) + '</span></a>';
  }
  function themeBtn(extra) {
    return '<button type="button" class="icon-btn theme-toggle relative ' + (extra || '') + '" data-theme-toggle aria-label="Switch between light and dark theme">' +
      '<i data-lucide="sun" class="sun h-[18px] w-[18px]"></i><i data-lucide="moon" class="moon h-[18px] w-[18px]"></i></button>';
  }

  /* ---------- header ---------- */
  var header = document.getElementById('site-header');
  if (header) {
    header.outerHTML =
      '<a href="#main" class="skip-link">Skip to content</a>' +
      '<header class="site-header" id="top-bar"><div class="container-x flex h-[72px] items-center justify-between gap-4">' +
      logo() +
      '<nav class="hidden items-center gap-7 lg:flex" aria-label="Main">' +
      NAV.map(function (n) { return '<a class="nav-link" href="' + n.href + '"' + (current === n.key ? ' aria-current="page"' : '') + '>' + n.label + '</a>'; }).join('') +
      '</nav>' +
      '<div class="flex items-center gap-2">' + themeBtn() +
      '<a href="' + esc(Store.waLink('Hi, I would like to check on my car / ask a question.')) + '" target="_blank" rel="noopener" class="btn btn-ghost btn-sm hidden md:inline-flex"><i data-lucide="message-circle" class="h-4 w-4"></i>Track / Contact</a>' +
      '<a href="/book" class="btn btn-primary btn-sm hidden sm:inline-flex">Book a service <span class="badge-count" data-estimate-count></span></a>' +
      '<button type="button" class="icon-btn lg:hidden" data-open-menu aria-label="Open menu" aria-expanded="false" aria-controls="mobile-menu"><i data-lucide="menu" class="h-5 w-5"></i></button>' +
      '</div></div></header>' +
      '<div class="mobile-menu" id="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu" hidden>' +
      '<div class="container-x flex h-[72px] items-center justify-between">' + logo() +
      '<button type="button" class="icon-btn" data-close-overlay aria-label="Close menu"><i data-lucide="x" class="h-5 w-5"></i></button></div>' +
      '<nav class="container-x mt-6 flex flex-1 flex-col gap-1" aria-label="Mobile">' +
      [{ href: '/', label: 'Home' }].concat(NAV).map(function (n, i) {
        return '<a class="mm-link flex items-center justify-between border-b border-line py-4 font-head text-[1.7rem] font-bold tracking-tight" style-delay="' + i + '" href="' + n.href + '">' + n.label + '<i data-lucide="arrow-up-right" class="h-5 w-5 text-muted"></i></a>';
      }).join('') +
      '</nav>' +
      '<div class="container-x mb-8 mt-6 grid gap-3">' +
      '<div class="flex items-center justify-between rounded-xl border border-line bg-surface px-4 py-3"><span class="text-sm font-semibold">Theme</span>' + themeBtn() + '</div>' +
      '<a href="/book" class="btn btn-primary btn-lg btn-block">Book a service <span class="badge-count" data-estimate-count></span></a>' +
      '<a href="' + esc(Store.waLink()) + '" target="_blank" rel="noopener" class="btn btn-wa btn-lg btn-block"><i data-lucide="message-circle" class="h-5 w-5"></i>WhatsApp us</a>' +
      '</div></div>';
  }
  document.querySelectorAll('.mm-link').forEach(function (a, i) { a.style.transitionDelay = (80 + i * 45) + 'ms'; a.removeAttribute('style-delay'); });

  /* ---------- footer ---------- */
  var footer = document.getElementById('site-footer');
  if (footer) {
    var bySystem = DATA.systems.slice(0, 6).map(function (sys) {
      var first = DATA.services.find(function (s) { return s.system === sys.id; });
      return first ? '<li><a href="/services?system=' + sys.id + '">' + esc(sys.label) + '</a></li>' : '';
    }).join('');
    var social = [['facebook', 'facebook'], ['instagram', 'instagram'], ['youtube', 'youtube'], ['tiktok', 'music-2']].map(function (s) {
      return '<a href="' + esc(CONFIG.social[s[0]]) + '" target="_blank" rel="noopener" class="icon-btn !h-10 !w-10 !border-[#222A2F] !bg-transparent" aria-label="' + s[0] + '"><i data-lucide="' + s[1] + '" class="h-4 w-4"></i></a>';
    }).join('') + '<a href="' + esc(Store.waLink()) + '" target="_blank" rel="noopener" class="icon-btn !h-10 !w-10 !border-[#222A2F] !bg-transparent" aria-label="WhatsApp"><i data-lucide="message-circle" class="h-4 w-4"></i></a>';
    var year = new Date().getFullYear();
    footer.outerHTML =
      '<footer class="site-footer" id="contact">' +
      '<div class="container-x py-14">' +
      '<div class="grid gap-6 rounded-2xl border border-[#222A2F] bg-white/[0.03] p-6 md:grid-cols-[1.2fr_1fr_auto] md:items-center md:p-8">' +
      '<div><p class="f-title !mb-2">Quick estimate</p><p class="font-head text-[1.45rem] font-bold leading-tight text-white">Not sure what is wrong? Send a 10-second video.</p></div>' +
      '<form class="flex gap-2" data-quick-estimate><label class="visually-hidden" for="qe-sys">System</label><select id="qe-sys" class="select !border-[#2A3338] !bg-[#151B1F] !text-white">' +
      DATA.systems.map(function (s) { return '<option value="' + s.id + '">' + esc(s.label) + '</option>'; }).join('') +
      '</select><button class="btn btn-primary" type="submit">Find issue</button></form>' +
      '<a href="' + esc(Store.waLink('Hi, I am sending a short video of the problem with my car.')) + '" target="_blank" rel="noopener" class="btn btn-wa"><i data-lucide="video" class="h-4 w-4"></i>Send video</a>' +
      '</div>' +
      '<div class="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr_1.2fr]">' +
      '<div><div class="text-white">' + logo() + '</div><p class="mt-4 max-w-[32ch] text-sm leading-relaxed text-[#9AA5AA]">An honest workshop in Tejgaon. Written estimate before work, photo proof during, and a warranty card after.</p><div class="mt-5 flex flex-wrap gap-2">' + social + '</div></div>' +
      '<div><p class="f-title">Services</p><ul class="space-y-2.5 text-sm">' + bySystem + '</ul></div>' +
      '<div><p class="f-title">Packages</p><ul class="space-y-2.5 text-sm">' + DATA.packages.map(function (p) { return '<li><a href="/packages#pkg-' + p.id + '">' + esc(p.name) + ' · ' + esc(p.km) + '</a></li>'; }).join('') + '<li><a href="/packages#compare">Compare packages</a></li></ul></div>' +
      '<div><p class="f-title">Workshop</p><ul class="space-y-2.5 text-sm"><li><a href="/#workshop">About the bay</a></li><li><a href="/#workshop">Equipment</a></li><li><a href="/#workshop">Technicians</a></li><li><a href="' + esc(Store.waLink('Hi, I would like to ask about job openings.')) + '" target="_blank" rel="noopener">Careers</a></li><li><a href="/#estimates">Service notes</a></li></ul></div>' +
      '<div><p class="f-title">Help</p><ul class="space-y-2.5 text-sm"><li><a href="/diagnose">Symptom guide</a></li><li><a href="/policy#estimate">Estimate help</a></li><li><a href="/policy#warranty">Warranty</a></li><li><a href="/#coverage">Pickup areas</a></li><li><a href="/policy#cancellation">Cancellation</a></li><li><a href="/#faq">FAQ</a></li></ul></div>' +
      '<div><p class="f-title">Contact</p><ul class="space-y-3 text-sm">' +
      '<li><a class="flex items-start gap-2" href="' + esc(Store.waLink()) + '" target="_blank" rel="noopener"><i data-lucide="message-circle" class="mt-0.5 h-4 w-4 flex-none"></i>WhatsApp: click to chat</a></li>' +
      '<li><a class="flex items-start gap-2" href="tel:' + esc(CONFIG.workshop.phone.replace(/[^\d+]/g, '')) + '"><i data-lucide="phone" class="mt-0.5 h-4 w-4 flex-none"></i>' + esc(CONFIG.workshop.phone) + '</a></li>' +
      '<li><a class="flex items-start gap-2" href="mailto:' + esc(CONFIG.email) + '"><i data-lucide="mail" class="mt-0.5 h-4 w-4 flex-none"></i>' + esc(CONFIG.email) + '</a></li>' +
      '<li class="flex items-start gap-2 text-[#9AA5AA]"><i data-lucide="map-pin" class="mt-0.5 h-4 w-4 flex-none"></i>' + esc(CONFIG.workshop.address) + '</li>' +
      '<li class="flex items-start gap-2 text-[#9AA5AA]"><i data-lucide="clock" class="mt-0.5 h-4 w-4 flex-none"></i>' + esc(CONFIG.workshop.hours) + '</li>' +
      '<li><a class="link-arrow text-white" href="' + esc(CONFIG.workshop.mapUrl) + '" target="_blank" rel="noopener">Get directions <i data-lucide="arrow-up-right" class="h-4 w-4"></i></a></li>' +
      '</ul></div></div>' +
      '<div class="f-rule mt-14 flex flex-col gap-5 border-t pt-6 text-[0.8rem] text-[#7E8A90] md:flex-row md:items-center md:justify-between">' +
      '<p>© ' + year + ' ' + esc(CONFIG.brandName) + '. Prices on this site are indicative.</p>' +
      '<div class="flex flex-wrap gap-x-5 gap-y-2"><a href="/policy#privacy">Privacy</a><a href="/policy#terms">Terms</a><a href="/policy#estimate">Estimates</a><a href="/policy#warranty">Warranty</a><a href="/policy#pickup">Pickup</a></div>' +
      '<div class="flex flex-wrap items-center gap-2"><span class="chip chip-mono !border-[#2A3338] !bg-transparent !text-[#9AA5AA]">Cash</span><span class="chip chip-mono !border-[#2A3338] !bg-transparent !text-[#9AA5AA]">Card at workshop</span><span class="chip chip-mono !border-[#2A3338] !bg-transparent !text-[#9AA5AA]">Mobile banking</span></div>' +
      '</div></div></footer>';
  }

  /* ---------- bubble, back to top, toasts ---------- */
  var extras = document.createElement('div');
  extras.innerHTML =
    '<a class="wa-bubble" href="' + esc(Store.waLink('Hi, I have a question about my car.')) + '" target="_blank" rel="noopener" aria-label="Chat on WhatsApp"><i data-lucide="message-circle" class="h-7 w-7"></i><span class="wa-tip">Send a photo of the noise or leak</span></a>' +
    '<button type="button" class="to-top" aria-label="Back to top" data-to-top><i data-lucide="arrow-up" class="h-5 w-5"></i></button>' +
    '<div class="scrim" data-scrim></div><div class="toast-stack" role="status" aria-live="polite"></div>';
  while (extras.firstChild) document.body.appendChild(extras.firstChild);
  if (document.querySelector('.sticky-bar')) document.body.classList.add('has-sticky-bar');

  var bubble = document.querySelector('.wa-bubble');
  if (!Store.read(CONFIG.storageKeys.tipSeen, null)) {
    setTimeout(function () { bubble.classList.add('tip-on'); setTimeout(function () { bubble.classList.remove('tip-on'); }, 3600); Store.write(CONFIG.storageKeys.tipSeen, { at: Date.now() }); }, 4000);
  }

  /* ---------- theme ---------- */
  function applyTheme(dark, animate) {
    var root = document.documentElement;
    if (animate && !reduce) { root.classList.add('theme-anim'); setTimeout(function () { root.classList.remove('theme-anim'); }, 320); }
    root.classList.toggle('dark', dark);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#0C0F11' : '#F1F1EE');
  }
  document.addEventListener('click', function (e) {
    if (!e.target.closest('[data-theme-toggle]')) return;
    var dark = !document.documentElement.classList.contains('dark');
    applyTheme(dark, true);
    try { localStorage.setItem(CONFIG.storageKeys.theme, dark ? 'dark' : 'light'); } catch (err) { /* ignore */ }
  });
  try {
    if (!localStorage.getItem(CONFIG.storageKeys.theme) && window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) { applyTheme(e.matches, true); });
    }
  } catch (e) { /* ignore */ }

  /* ---------- overlays (menu, drawers, modals) ---------- */
  var stack = [];
  var scrim = document.querySelector('[data-scrim]');
  var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  function openOverlay(el, trigger) {
    if (!el || stack.some(function (o) { return o.el === el; })) return;
    var wasHidden = el.hidden;
    el.hidden = false;
    requestAnimationFrame(function () { el.classList.add('is-open'); });
    stack.push({ el: el, trigger: trigger || document.activeElement, wasHidden: wasHidden });
    if (!el.classList.contains('mobile-menu')) scrim.classList.add('is-open');
    document.body.classList.add('is-locked');
    if (trigger) trigger.setAttribute('aria-expanded', 'true');
    setTimeout(function () { var f = el.querySelector(FOCUSABLE); if (f) f.focus(); }, 60);
  }
  function closeTop() {
    var top = stack.pop();
    if (!top) return;
    top.el.classList.remove('is-open');
    if (top.wasHidden) setTimeout(function () { if (!top.el.classList.contains('is-open')) top.el.hidden = true; }, 340);
    if (top.trigger && top.trigger.setAttribute) { top.trigger.setAttribute('aria-expanded', 'false'); top.trigger.focus(); }
    if (!stack.some(function (o) { return !o.el.classList.contains('mobile-menu'); })) scrim.classList.remove('is-open');
    if (!stack.length) document.body.classList.remove('is-locked');
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && stack.length) { e.preventDefault(); closeTop(); return; }
    if (e.key === 'Tab' && stack.length) {
      var el = stack[stack.length - 1].el;
      var items = Array.prototype.filter.call(el.querySelectorAll(FOCUSABLE), function (x) { return x.offsetParent !== null || x === document.activeElement; });
      if (!items.length) return;
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  scrim.addEventListener('click', closeTop);

  /* ---------- delegation ---------- */
  document.addEventListener('click', function (e) {
    var t;
    if ((t = e.target.closest('[data-open-menu]'))) { openOverlay(document.getElementById('mobile-menu'), t); return; }
    if ((t = e.target.closest('[data-open-drawer]'))) { openOverlay(document.getElementById(t.getAttribute('data-open-drawer')), t); return; }
    if (e.target.closest('[data-close-overlay]')) { closeTop(); return; }
    if ((t = e.target.closest('.mobile-menu a[href]'))) { closeTop(); return; }
    if ((t = e.target.closest('[data-add-service]'))) {
      e.preventDefault();
      var id = t.getAttribute('data-add-service');
      Store.toggleService(id);
      return;
    }
    if ((t = e.target.closest('[data-remove-service]'))) { e.preventDefault(); Store.removeService(t.getAttribute('data-remove-service')); return; }
    if ((t = e.target.closest('[data-copy]'))) {
      var text = t.getAttribute('data-copy');
      var done = function () { Store.toast('Copied ' + text, { icon: 'copy' }); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, done); else done();
      return;
    }
    if (e.target.closest('[data-to-top]')) { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); return; }
    if ((t = e.target.closest('.acc-btn'))) {
      var open = t.getAttribute('aria-expanded') === 'true';
      var panel = document.getElementById(t.getAttribute('aria-controls'));
      t.setAttribute('aria-expanded', String(!open));
      if (panel) panel.classList.toggle('is-open', !open);
      return;
    }
    if ((t = e.target.closest('[role="tab"][data-tab]'))) { selectTab(t, true); }
  });
  document.addEventListener('submit', function (e) {
    var f = e.target.closest('[data-quick-estimate]');
    if (!f) return;
    e.preventDefault();
    location.href = '/diagnose?system=' + encodeURIComponent(f.querySelector('select').value);
  });

  /* keep "Add to estimate" toggles in sync everywhere */
  function syncToggles() {
    var list = Store.draft.services;
    document.querySelectorAll('[data-add-service]').forEach(function (b) {
      var on = list.indexOf(b.getAttribute('data-add-service')) !== -1;
      b.setAttribute('aria-pressed', String(on));
      var label = b.querySelector('[data-label]');
      if (label) label.textContent = on ? 'Added' : (b.getAttribute('data-off') || 'Add to estimate');
      var icon = b.querySelector('[data-icon]');
      if (icon) { icon.setAttribute('data-lucide', on ? 'check' : 'plus'); }
      var card = b.closest('.svc-card');
      if (card) card.classList.toggle('is-selected', on);
    });
    if (window.lucide) lucide.createIcons();
  }
  Store.onChange(syncToggles);

  /* ---------- tabs ---------- */
  function selectTab(tab, focus) {
    var list = tab.closest('[role="tablist"]');
    list.querySelectorAll('[role="tab"]').forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      var p = document.getElementById(t.getAttribute('aria-controls'));
      if (p) p.hidden = !on;
    });
    if (focus) tab.focus();
    if (tab.hasAttribute('data-hash')) history.replaceState(null, '', '#' + tab.getAttribute('data-hash'));
  }
  document.addEventListener('keydown', function (e) {
    var tab = e.target.closest && e.target.closest('[role="tab"][data-tab]');
    if (!tab || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
    var tabs = Array.prototype.slice.call(tab.closest('[role="tablist"]').querySelectorAll('[role="tab"]'));
    var i = tabs.indexOf(tab) + (e.key === 'ArrowRight' ? 1 : -1);
    selectTab(tabs[(i + tabs.length) % tabs.length], true);
    e.preventDefault();
  });

  /* ---------- scroll: header state, back-to-top, parallax ---------- */
  var bar = document.getElementById('top-bar');
  var toTop = document.querySelector('[data-to-top]');
  var parallax = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  var ticking = false;
  function onScroll() {
    var y = window.scrollY || 0;
    if (bar) bar.classList.toggle('is-scrolled', y > 8);
    if (toTop) toTop.classList.toggle('is-on', y > 900);
    if (!reduce) parallax.forEach(function (el) { el.style.transform = 'translate3d(0,' + (y * parseFloat(el.getAttribute('data-parallax'))).toFixed(1) + 'px,0)'; });
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- reveal, counters, gauges, images ---------- */
  function countUp(el) {
    var target = parseFloat(el.getAttribute('data-count-to'));
    if (isNaN(target)) return;
    if (reduce) { el.textContent = target.toLocaleString('en-IN'); return; }
    var start = performance.now(), dur = 1200;
    (function step(now) {
      var p = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString('en-IN');
      if (p < 1) requestAnimationFrame(step);
    })(start);
  }
  function setGauge(el) {
    var score = Math.max(0, Math.min(100, parseFloat(el.getAttribute('data-gauge')) || 0));
    var needle = el.querySelector('.g-needle');
    var fill = el.querySelector('.g-fill');
    if (needle) needle.style.transform = 'rotate(' + (-90 + score * 1.8) + 'deg)';
    if (fill) fill.style.strokeDashoffset = String(251.3 * (1 - score / 100));
    var label = el.querySelector('[data-gauge-value]');
    if (label) { label.setAttribute('data-count-to', String(score)); countUp(label); }
  }
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target;
      el.classList.add('is-in');
      if (el.hasAttribute('data-count-to')) countUp(el);
      if (el.hasAttribute('data-gauge')) setTimeout(function () { setGauge(el); }, 250);
      io.unobserve(el);
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -40px 0px' }) : null;
  window.Shell = {
    observe: function (root) {
      (root || document).querySelectorAll('.reveal, .torque-line, [data-count-to], [data-gauge]').forEach(function (el) {
        if (el.closest('[data-gauge]') && !el.hasAttribute('data-gauge')) return;
        if (io) io.observe(el); else { el.classList.add('is-in'); if (el.hasAttribute('data-gauge')) setGauge(el); }
      });
      (root || document).querySelectorAll('img.img-fade').forEach(function (img) {
        if (img.complete && img.naturalWidth) img.classList.add('is-loaded');
        else { img.addEventListener('load', function () { img.classList.add('is-loaded'); }, { once: true }); img.addEventListener('error', function () { img.classList.add('is-loaded'); }, { once: true }); }
      });
      syncToggles();
      Store.emit('render');
      if (window.lucide) lucide.createIcons();
    },
    open: openOverlay,
    close: closeTop,
    selectTab: selectTab,
    setGauge: setGauge,
    stars: function (n) { var s = ''; for (var i = 1; i <= 5; i++) s += '<i data-lucide="star" class="h-4 w-4 ' + (i <= n ? 'fill-current' : 'opacity-30') + '"></i>'; return '<span class="stars" aria-label="' + n + ' out of 5 stars">' + s + '</span>'; },
    imgTag: function (src, alt, w, h, cls, eager) {
      return '<img src="' + esc(src) + '" alt="' + esc(alt) + '" width="' + w + '" height="' + h + '" class="img-fade ' + (cls || '') + '"' + (eager ? '' : ' loading="lazy"') + ' decoding="async" onerror="this.onerror=null;this.src=\'/assets/img/fallback.svg\'">';
    }
  };

  /* ---------- shared card renderer (also used by services page) ---------- */
  window.renderServiceCard = function (s, opts) {
    opts = opts || {};
    var E = Estimate;
    var sys = DATA.systems.find(function (x) { return x.id === s.system; });
    return '<article class="svc-card reveal" data-id="' + esc(s.id) + '">' +
      '<a href="/service?id=' + encodeURIComponent(s.id) + '" class="svc-media block" tabindex="-1" aria-hidden="true">' + Shell.imgTag(s.image, s.title, 900, 562, 'h-full w-full object-cover') + '</a>' +
      '<div class="rule-amber"></div>' +
      '<div class="flex flex-1 flex-col p-5">' +
      '<div class="flex items-center justify-between gap-2"><span class="code-tag">' + esc(s.code) + '</span><span class="font-mono text-[0.68rem] uppercase tracking-[0.1em] text-muted">' + esc(sys ? sys.label : '') + '</span></div>' +
      '<h3 class="h-card mt-3"><a href="/service?id=' + encodeURIComponent(s.id) + '" class="hover:underline decoration-primary decoration-2 underline-offset-4">' + esc(s.title) + '</a></h3>' +
      (opts.summary !== false ? '<p class="mt-2 clamp-2 text-[0.9rem] text-muted">' + esc(s.summary) + '</p>' : '') +
      '<div class="mt-4 flex flex-wrap gap-2"><span class="chip chip-mono"><i data-lucide="clock" class="h-3.5 w-3.5"></i>' + E.duration(s.minutes) + '</span>' +
      (s.warrantyMonths ? '<span class="chip chip-mono"><i data-lucide="shield-check" class="h-3.5 w-3.5"></i>' + s.warrantyMonths + ' mo warranty</span>' : '') + '</div>' +
      '<div class="mt-auto flex items-end justify-between gap-3 pt-5">' +
      '<div><p class="font-mono text-[0.64rem] uppercase tracking-[0.14em] text-muted">From · indicative</p><p class="font-mono text-[1.12rem] font-semibold num">' + E.money(s.priceFrom) + '</p></div>' +
      '<div class="flex gap-2"><a href="/service?id=' + encodeURIComponent(s.id) + '" class="btn btn-ghost btn-sm">Details</a>' +
      '<button type="button" class="btn btn-sm add-toggle" data-add-service="' + esc(s.id) + '" aria-pressed="false"><i data-icon data-lucide="plus" class="h-4 w-4"></i><span data-label>Add to estimate</span></button></div>' +
      '</div></div></article>';
  };

  /* marquee: duplicate content for a seamless loop */
  document.querySelectorAll('.marquee-track').forEach(function (track) {
    track.innerHTML += track.innerHTML;
    Array.prototype.slice.call(track.children, track.children.length / 2).forEach(function (c) { c.setAttribute('aria-hidden', 'true'); });
  });

  /* open the tab named in the URL hash (policy page, packages anchors) */
  if (location.hash) {
    var tab = document.querySelector('[role="tab"][data-hash="' + location.hash.slice(1).replace(/[^\w-]/g, '') + '"]');
    if (tab) selectTab(tab, false);
  }

  document.addEventListener('DOMContentLoaded', function () { Shell.observe(); });
  if (document.readyState !== 'loading') Shell.observe();
})();
