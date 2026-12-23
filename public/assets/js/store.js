/* =========================================================================
   Shared store: estimate draft, vehicle profile, booking history, recently
   viewed, toasts and small helpers. One module, exposed as window.Store.
   Every localStorage access is wrapped in try/catch and validated.
   ========================================================================= */
(function () {
  var K = CONFIG.storageKeys;
  var listeners = [];

  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var v = JSON.parse(raw);
      return v === null || typeof v !== 'object' ? fallback : v;
    } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
  }
  function remove(key) { try { localStorage.removeItem(key); } catch (e) { /* ignore */ } }

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var validService = function (id) { return !!Estimate.service(id); };
  var validSymptom = function (id) { return DATA.symptoms.some(function (s) { return s.id === id; }); };
  var validPackage = function (id) { return DATA.packages.some(function (p) { return p.id === id; }); };

  function cleanDraft(d) {
    d = d && typeof d === 'object' ? d : {};
    return {
      services: Array.isArray(d.services) ? d.services.filter(validService).slice(0, 12) : [],
      symptoms: Array.isArray(d.symptoms) ? d.symptoms.filter(validSymptom).slice(0, 5) : [],
      packageId: validPackage(d.packageId) ? d.packageId : null,
      notes: typeof d.notes === 'string' ? d.notes.slice(0, 600) : '',
      booking: d.booking && typeof d.booking === 'object' ? d.booking : null,
      updatedAt: d.updatedAt || null
    };
  }
  function cleanVehicle(v) {
    v = v && typeof v === 'object' ? v : {};
    var brand = DATA.brands.find(function (b) { return b.id === v.brand; });
    return {
      brand: brand ? brand.id : '',
      model: brand && brand.models.some(function (m) { return m.name === v.model; }) ? v.model : '',
      year: /^\d{4}$/.test(String(v.year || '')) ? String(v.year) : '',
      fuel: ['petrol', 'octane', 'diesel', 'hybrid', 'cng'].indexOf(v.fuel) !== -1 ? v.fuel : '',
      transmission: ['auto', 'manual', 'cvt'].indexOf(v.transmission) !== -1 ? v.transmission : '',
      mileage: /^\d{1,7}$/.test(String(v.mileage || '')) ? String(v.mileage) : '',
      reg: typeof v.reg === 'string' ? v.reg.slice(0, 40) : ''
    };
  }

  var draft = cleanDraft(read(K.draft, {}));
  var vehicle = cleanVehicle(read(K.vehicle, {}));

  function emit(reason) {
    listeners.forEach(function (fn) { try { fn(draft, reason); } catch (e) { /* listener error must not break others */ } });
    document.querySelectorAll('[data-estimate-count]').forEach(function (el) {
      var n = draft.services.length + (draft.packageId ? 1 : 0);
      var before = el.getAttribute('data-count');
      el.textContent = n ? String(n) : '';
      el.setAttribute('data-count', String(n));
      if (before !== null && before !== String(n) && n) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
    });
  }
  function saveDraft(patch) {
    draft = cleanDraft(Object.assign({}, draft, patch, { updatedAt: new Date().toISOString() }));
    write(K.draft, draft);
    emit('draft');
    return draft;
  }

  function addService(id) {
    if (!validService(id) || draft.services.indexOf(id) !== -1) return false;
    saveDraft({ services: draft.services.concat(id) });
    var s = Estimate.service(id);
    toast('Added ' + s.code + ' to your estimate', { icon: 'plus' });
    return true;
  }
  function removeService(id) {
    if (draft.services.indexOf(id) === -1) return false;
    saveDraft({ services: draft.services.filter(function (x) { return x !== id; }) });
    toast('Removed from your estimate', { icon: 'minus' });
    return true;
  }
  function toggleService(id) { return draft.services.indexOf(id) === -1 ? addService(id) : !removeService(id); }
  function addMany(ids) {
    var next = draft.services.slice();
    ids.forEach(function (id) { if (validService(id) && next.indexOf(id) === -1) next.push(id); });
    var added = next.length - draft.services.length;
    saveDraft({ services: next });
    toast(added ? added + ' service' + (added > 1 ? 's' : '') + ' added to your estimate' : 'Already in your estimate', { icon: 'list-checks' });
  }
  function setPackage(id) { saveDraft({ packageId: validPackage(id) ? id : null }); }
  function clear() { draft = cleanDraft({}); remove(K.draft); emit('clear'); }

  function saveVehicle(v) { vehicle = cleanVehicle(Object.assign({}, vehicle, v)); write(K.vehicle, vehicle); emit('vehicle'); return vehicle; }

  function history() { var h = read(K.history, []); return Array.isArray(h) ? h.filter(function (x) { return x && x.ref; }) : []; }
  function addHistory(entry) { var h = history(); h.unshift(entry); write(K.history, h.slice(0, 20)); }

  function recent() { var r = read(K.recent, []); return Array.isArray(r) ? r.filter(validService) : []; }
  function pushRecent(id) { if (!validService(id)) return; var r = recent().filter(function (x) { return x !== id; }); r.unshift(id); write(K.recent, r.slice(0, 8)); }

  function refId() {
    var d = new Date();
    var p = function (n) { return String(n).padStart(2, '0'); };
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var rnd = '';
    var buf = new Uint32Array(4);
    try { crypto.getRandomValues(buf); } catch (e) { for (var i = 0; i < 4; i++) buf[i] = Math.floor(Math.random() * 1e9); }
    for (var j = 0; j < 4; j++) rnd += chars[buf[j] % chars.length];
    return CONFIG.refPrefix + '-' + String(d.getFullYear()).slice(2) + p(d.getMonth() + 1) + p(d.getDate()) + '-' + rnd;
  }

  function waLink(text) { return 'https://wa.me/' + CONFIG.whatsappNumber + (text ? '?text=' + encodeURIComponent(text) : ''); }

  /* ---------- toasts ---------- */
  function toast(message, opts) {
    opts = opts || {};
    var stack = document.querySelector('.toast-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.className = 'toast-stack';
      stack.setAttribute('role', 'status');
      stack.setAttribute('aria-live', 'polite');
      document.body.appendChild(stack);
    }
    var el = document.createElement('div');
    el.className = 'toast' + (opts.error ? ' is-error' : '');
    el.innerHTML = '<span class="t-icon"><i data-lucide="' + esc(opts.icon || (opts.error ? 'alert-triangle' : 'check')) + '" class="h-4 w-4"></i></span><span>' + esc(message) + '</span>';
    stack.appendChild(el);
    if (window.lucide) lucide.createIcons();
    while (stack.children.length > 3) stack.removeChild(stack.firstChild);
    setTimeout(function () { el.classList.add('out'); setTimeout(function () { el.remove(); }, 280); }, opts.duration || 2800);
  }

  function onChange(fn) { listeners.push(fn); }
  function param(name) { try { return new URLSearchParams(location.search).get(name); } catch (e) { return null; } }

  window.Store = {
    get draft() { return draft; },
    get vehicle() { return vehicle; },
    saveDraft: saveDraft, saveVehicle: saveVehicle, addService: addService, removeService: removeService,
    toggleService: toggleService, addMany: addMany, setPackage: setPackage, clear: clear,
    serviceList: function () { return draft.services.slice(); },
    history: history, addHistory: addHistory, recent: recent, pushRecent: pushRecent,
    refId: refId, waLink: waLink, toast: toast, onChange: onChange, esc: esc, param: param,
    read: read, write: write, emit: emit
  };
})();
