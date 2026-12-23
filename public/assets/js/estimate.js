/* =========================================================================
   Shared estimate engine.
   range = Σ service (priceFrom..priceTo) × vehicle-class factor
   Labour share = minutes / 60 × CONFIG.estimate.labourRatePerHour (shown as a breakdown).
   Fees (inspection, express, pickup outside area) are added on top. The result is
   always a RANGE; the final bill follows a physical inspection.
   ========================================================================= */
(function () {
  var byId = {};
  DATA.services.forEach(function (s) { byId[s.id] = s; });

  function service(id) { return byId[id] || null; }

  function vehicleFactor(vehicle) {
    if (!vehicle || !vehicle.brand || !vehicle.model) return { factor: 1, cls: null };
    var brand = DATA.brands.find(function (b) { return b.id === vehicle.brand; });
    var model = brand && brand.models.find(function (m) { return m.name === vehicle.model; });
    var cls = model ? model.cls : null;
    return { factor: cls ? DATA.vehicleClasses[cls].factor : 1, cls: cls };
  }

  function round50(n) { return Math.round(n / 50) * 50; }

  function lines(ids, vehicle) {
    var f = vehicleFactor(vehicle).factor;
    return ids.map(service).filter(Boolean).map(function (s) {
      var labour = round50((s.minutes / 60) * CONFIG.estimate.labourRatePerHour);
      return {
        id: s.id, code: s.code, title: s.title, minutes: s.minutes,
        from: round50(s.priceFrom * f), to: round50(s.priceTo * f),
        labour: Math.min(labour, round50(s.priceFrom * f))
      };
    });
  }

  /**
   * opts: { services: [ids], vehicle, area, express, inspectionOnly, packageId }
   * returns { lines, packageLine, servicesFrom, servicesTo, fees: [{label, amount, note}], totalFrom, totalTo, minutes, empty }
   */
  function compute(opts) {
    opts = opts || {};
    var ls = lines(opts.services || [], opts.vehicle);
    var pkg = opts.packageId ? DATA.packages.find(function (p) { return p.id === opts.packageId; }) : null;
    var f = vehicleFactor(opts.vehicle).factor;
    var packageLine = pkg ? { id: pkg.id, title: pkg.name + ' maintenance package', from: round50(pkg.price * f), to: round50(pkg.price * f * 1.12), minutes: pkg.minutes } : null;
    var from = ls.reduce(function (a, l) { return a + l.from; }, 0) + (packageLine ? packageLine.from : 0);
    var to = ls.reduce(function (a, l) { return a + l.to; }, 0) + (packageLine ? packageLine.to : 0);
    var minutes = ls.reduce(function (a, l) { return a + l.minutes; }, 0) + (packageLine ? packageLine.minutes : 0);
    var fees = [];
    fees.push({ id: 'inspection', label: 'Inspection fee', amount: CONFIG.fees.inspection, note: 'Adjusted against the repair when you approve it' });
    if (opts.express) fees.push({ id: 'express', label: 'Express same-day', amount: CONFIG.fees.expressSameDay, note: 'Priority bay, subject to parts' });
    if (opts.area && !isFreeArea(opts.area) && opts.handover === 'pickup') fees.push({ id: 'pickup', label: 'Pickup outside free areas', amount: CONFIG.fees.pickupOutsideArea, note: 'Up to ' + CONFIG.pickup.maxKm + ' km' });
    var feeTotal = fees.reduce(function (a, x) { return a + x.amount; }, 0);
    var vat = CONFIG.estimate.vatPercent ? CONFIG.estimate.vatPercent / 100 : 0;
    return {
      lines: ls, packageLine: packageLine,
      servicesFrom: from, servicesTo: to, fees: fees,
      totalFrom: Math.round((from + feeTotal) * (1 + vat)), totalTo: Math.round((to + feeTotal) * (1 + vat)),
      vatPercent: CONFIG.estimate.vatPercent, minutes: minutes,
      empty: !ls.length && !packageLine
    };
  }

  function isFreeArea(area) { return CONFIG.pickup.free && CONFIG.pickup.areas.indexOf(area) !== -1; }

  /** Symptom ids -> causes (deduped, ordered by confidence) + recommended services. */
  function fromSymptoms(symptomIds) {
    var order = { common: 0, possible: 1, check: 2 };
    var seen = {};
    var list = [];
    symptomIds.forEach(function (sid) {
      var s = DATA.symptoms.find(function (x) { return x.id === sid; });
      if (!s) return;
      s.likely.forEach(function (cid) {
        var c = DATA.causes[cid];
        if (!c || seen[cid]) return;
        seen[cid] = true;
        list.push({ id: cid, label: c.label, confidence: c.confidence, services: c.services.filter(service), from: s.label });
      });
    });
    list.sort(function (a, b) { return order[a.confidence] - order[b.confidence]; });
    var svc = [];
    list.forEach(function (c) { c.services.forEach(function (id) { if (svc.indexOf(id) === -1) svc.push(id); }); });
    return { causes: list, services: svc };
  }

  function money(n) { return CONFIG.currency + Number(n || 0).toLocaleString('en-IN'); }
  function range(a, b) { return a === b ? money(a) : money(a) + '–' + money(b); }
  function duration(min) {
    if (min >= 1440) return Math.round(min / 1440) + (min >= 2880 ? ' days' : ' day');
    if (min < 60) return min + ' min';
    var h = Math.floor(min / 60), m = min % 60;
    return h + ' h' + (m ? ' ' + m + ' min' : '');
  }
  const confLabel = { common: 'Common cause', possible: 'Possible', check: 'Check first' };

  window.Estimate = {
    service: service, compute: compute, lines: lines, fromSymptoms: fromSymptoms, vehicleFactor: vehicleFactor,
    isFreeArea: isFreeArea, money: money, range: range, duration: duration, confLabel: confLabel
  };
})();
