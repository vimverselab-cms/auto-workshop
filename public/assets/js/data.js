/* =========================================================================
   Catalogue data. Every price is INDICATIVE (parts + labour for a typical
   sedan) and is labelled so in the UI. The final bill follows inspection.
   ========================================================================= */
(function () {
  var U = 'https://images.unsplash.com/';
  var img = function (id, w) { return U + id + '?w=' + (w || 900) + '&q=80&auto=format&fit=crop'; };

  var IMG = {
    hero: img('photo-1652852592938-15bf8c50ab6d', 1600),
    bay: img('photo-1727893119356-1702fe921cf9', 1400),
    bay2: img('photo-1767681092416-bccf9410bda4', 1200),
    lift: img('photo-1723099971299-3789db53604c', 1200),
    tools: img('photo-1760310936486-4dd450aab2a8', 1200),
    brake: img('photo-1760317890314-e964ffd7e6a6'),
    brake2: img('photo-1696494561430-de087dd0bd69'),
    suspension: img('photo-1772308005714-976160554238'),
    spring: img('photo-1785338215401-51c15e4037b8'),
    ac: img('photo-1778938525731-0a254548f58f'),
    vent: img('photo-1542399204-b8dd4af5113d'),
    diag: img('photo-1771340012378-3c86cb649193'),
    diag2: img('photo-1625047509248-ec889cbff17f'),
    oil: img('photo-1771340742493-52fbd5476ccb'),
    oil2: img('photo-1487754180451-c456f719a1fc'),
    tyre: img('photo-1764015805414-df7de89d405b'),
    tyre2: img('photo-1645445522156-9ac06bc7a767'),
    wheel: img('photo-1682189165011-d4305d2b0ced'),
    battery: img('photo-1765211003026-f7666ea3a948'),
    electrical: img('photo-1606577924006-27d39b132ae2'),
    body: img('photo-1780558852670-3f49298ecc1f'),
    under: img('photo-1702146713858-8e7d1cc29fe8'),
    inspection: img('photo-1564519905873-975ffa367392'),
    tech: img('photo-1771340012319-0b4fca008b54', 800)
  };

  var vehicleClasses = {
    hatch: { label: 'Hatchback', factor: 0.95 },
    sedan: { label: 'Sedan', factor: 1 },
    suv: { label: 'SUV / crossover', factor: 1.15 },
    large: { label: 'Large SUV', factor: 1.3 },
    van: { label: 'Van / microbus', factor: 1.2 }
  };

  var brands = [
    { id: 'toyota', name: 'Toyota', models: [
      { name: 'Axio', cls: 'sedan' }, { name: 'Allion', cls: 'sedan' }, { name: 'Premio', cls: 'sedan' },
      { name: 'Corolla', cls: 'sedan' }, { name: 'Aqua', cls: 'hatch' }, { name: 'C-HR', cls: 'suv' },
      { name: 'Noah', cls: 'van' }, { name: 'Hiace', cls: 'van' }, { name: 'Land Cruiser Prado', cls: 'large' }] },
    { id: 'honda', name: 'Honda', models: [
      { name: 'Vezel', cls: 'suv' }, { name: 'Civic', cls: 'sedan' }, { name: 'Grace', cls: 'sedan' },
      { name: 'Fit', cls: 'hatch' }, { name: 'CR-V', cls: 'suv' }] },
    { id: 'nissan', name: 'Nissan', models: [
      { name: 'X-Trail', cls: 'suv' }, { name: 'Sunny', cls: 'sedan' }, { name: 'Note', cls: 'hatch' }, { name: 'Bluebird Sylphy', cls: 'sedan' }] },
    { id: 'mitsubishi', name: 'Mitsubishi', models: [
      { name: 'Pajero Sport', cls: 'large' }, { name: 'Outlander', cls: 'suv' }, { name: 'Attrage', cls: 'sedan' }, { name: 'Xpander', cls: 'van' }] },
    { id: 'suzuki', name: 'Suzuki', models: [
      { name: 'Swift', cls: 'hatch' }, { name: 'Ciaz', cls: 'sedan' }, { name: 'Ertiga', cls: 'van' }, { name: 'Vitara', cls: 'suv' }] },
    { id: 'hyundai', name: 'Hyundai', models: [
      { name: 'Creta', cls: 'suv' }, { name: 'Elantra', cls: 'sedan' }, { name: 'Tucson', cls: 'suv' }, { name: 'Grand i10', cls: 'hatch' }] },
    { id: 'kia', name: 'Kia', models: [
      { name: 'Sportage', cls: 'suv' }, { name: 'Seltos', cls: 'suv' }, { name: 'Rio', cls: 'sedan' }] },
    { id: 'proton', name: 'Proton', models: [
      { name: 'Saga', cls: 'sedan' }, { name: 'X70', cls: 'suv' }] },
    { id: 'other', name: 'Other', models: [
      { name: 'Sedan', cls: 'sedan' }, { name: 'Hatchback', cls: 'hatch' }, { name: 'SUV', cls: 'suv' }, { name: 'Microbus', cls: 'van' }] }
  ];

  var systems = [
    { id: 'brakes', label: 'Brakes', icon: 'disc-3', blurb: 'Noise, vibration, soft pedal or pulling while braking.' },
    { id: 'engine', label: 'Engine', icon: 'cog', blurb: 'Warning lights, misfires, smoke, overheating or power loss.' },
    { id: 'suspension', label: 'Suspension', icon: 'move-vertical', blurb: 'Knocks over bumps, bouncing, a corner sitting low.' },
    { id: 'ac', label: 'AC & cooling', icon: 'snowflake', blurb: 'Warm air, weak flow, bad smell or noise from the AC.' },
    { id: 'electrical', label: 'Electrical', icon: 'zap', blurb: 'Hard starting, dim lights, battery drain, dead switches.' },
    { id: 'transmission', label: 'Transmission', icon: 'git-merge', blurb: 'Jerky shifts, slipping, delayed engagement, clutch issues.' },
    { id: 'steering', label: 'Steering & tyres', icon: 'circle-dot', blurb: 'Pulling, shaking wheel, uneven tyre wear, heavy steering.' },
    { id: 'body', label: 'Body & paint', icon: 'spray-can', blurb: 'Dents, scratches, rust bubbles, faded or mismatched paint.' }
  ];

  /* Likely causes: confidence common | possible | check (check first) */
  var causes = {
    'brake-pad-wear': { label: 'Worn brake pads', confidence: 'common', services: ['brk-04'] },
    'warped-disc': { label: 'Warped or scored discs', confidence: 'possible', services: ['brk-04'] },
    'caliper-stuck': { label: 'Sticking caliper or slide pins', confidence: 'possible', services: ['brk-07'] },
    'brake-fluid': { label: 'Old or low brake fluid, air in the lines', confidence: 'common', services: ['brk-07'] },
    'spark-plugs': { label: 'Worn spark plugs or ignition coil', confidence: 'common', services: ['eng-03'] },
    'sensor-fault': { label: 'Sensor fault (O2, MAF, coolant)', confidence: 'possible', services: ['eng-01'] },
    'oil-leak': { label: 'Gasket or seal oil leak', confidence: 'possible', services: ['eng-01', 'eng-05'] },
    'coolant-system': { label: 'Coolant leak, thermostat or radiator fan', confidence: 'common', services: ['eng-06'] },
    'throttle-dirty': { label: 'Dirty throttle body or injectors', confidence: 'possible', services: ['eng-03'] },
    'shock-worn': { label: 'Worn shock absorbers or struts', confidence: 'common', services: ['sus-02', 'sus-05'] },
    'bush-worn': { label: 'Worn bushes, links or ball joints', confidence: 'common', services: ['sus-02'] },
    'spring-sag': { label: 'Sagging or broken coil spring', confidence: 'possible', services: ['sus-05'] },
    'ac-gas-low': { label: 'Low refrigerant from a slow leak', confidence: 'common', services: ['ac-01'] },
    'ac-compressor': { label: 'Compressor clutch or relay', confidence: 'check', services: ['ac-04'] },
    'cabin-filter': { label: 'Blocked cabin filter or evaporator', confidence: 'common', services: ['ac-01'] },
    'battery-weak': { label: 'Weak or sulphated battery', confidence: 'common', services: ['ele-02'] },
    'alternator': { label: 'Alternator not charging', confidence: 'possible', services: ['ele-04'] },
    'wiring-fault': { label: 'Loose earth, fuse or wiring fault', confidence: 'check', services: ['ele-04'] },
    'atf-old': { label: 'Old or low transmission fluid', confidence: 'common', services: ['trn-02'] },
    'clutch-wear': { label: 'Worn clutch plate or release bearing', confidence: 'possible', services: ['trn-04'] },
    'mount-worn': { label: 'Worn engine or gearbox mounts', confidence: 'check', services: ['sus-02'] },
    'alignment-off': { label: 'Wheel alignment out of spec', confidence: 'common', services: ['tyr-01'] },
    'wheel-balance': { label: 'Wheels out of balance', confidence: 'common', services: ['tyr-01'] },
    'tyre-damage': { label: 'Damaged or worn-out tyre', confidence: 'possible', services: ['tyr-03'] },
    'power-steering': { label: 'Power steering fluid or rack seal', confidence: 'check', services: ['sus-02'] },
    'paint-damage': { label: 'Clear-coat or paint damage', confidence: 'common', services: ['bdy-01'] },
    'panel-dent': { label: 'Panel dent needing repair', confidence: 'common', services: ['bdy-03'] },
    'rust-start': { label: 'Rust starting under paint', confidence: 'possible', services: ['bdy-03'] }
  };

  var symptoms = [
    { id: 'squeal-braking', system: 'brakes', label: 'Squeal or grinding when braking', likely: ['brake-pad-wear', 'warped-disc'], severity: 'medium' },
    { id: 'pulls-braking', system: 'brakes', label: 'Car pulls to one side when braking', likely: ['caliper-stuck', 'brake-pad-wear'], severity: 'high' },
    { id: 'soft-pedal', system: 'brakes', label: 'Brake pedal feels soft or sinks', likely: ['brake-fluid', 'caliper-stuck'], severity: 'high' },
    { id: 'vibration-braking', system: 'brakes', label: 'Steering shakes when braking', likely: ['warped-disc'], severity: 'medium' },
    { id: 'check-engine', system: 'engine', label: 'Check-engine light is on', likely: ['sensor-fault', 'spark-plugs'], severity: 'medium' },
    { id: 'rough-idle', system: 'engine', label: 'Rough idle or engine shakes at signals', likely: ['spark-plugs', 'throttle-dirty'], severity: 'medium' },
    { id: 'overheating', system: 'engine', label: 'Temperature needle climbing or overheating', likely: ['coolant-system'], severity: 'high' },
    { id: 'oil-drops', system: 'engine', label: 'Oil drops under the car', likely: ['oil-leak'], severity: 'medium' },
    { id: 'low-power', system: 'engine', label: 'Low power or poor fuel economy', likely: ['throttle-dirty', 'sensor-fault', 'spark-plugs'], severity: 'low' },
    { id: 'knock-bumps', system: 'suspension', label: 'Knock or clunk over speed breakers', likely: ['bush-worn', 'shock-worn'], severity: 'medium' },
    { id: 'bouncy-ride', system: 'suspension', label: 'Car keeps bouncing after bumps', likely: ['shock-worn'], severity: 'medium' },
    { id: 'corner-low', system: 'suspension', label: 'One corner sits lower than the others', likely: ['spring-sag', 'shock-worn'], severity: 'medium' },
    { id: 'ac-warm', system: 'ac', label: 'AC blows warm air', likely: ['ac-gas-low', 'ac-compressor'], severity: 'low' },
    { id: 'ac-weak-flow', system: 'ac', label: 'Weak airflow from the vents', likely: ['cabin-filter'], severity: 'low' },
    { id: 'ac-smell', system: 'ac', label: 'Musty smell when the AC runs', likely: ['cabin-filter'], severity: 'low' },
    { id: 'hard-start', system: 'electrical', label: 'Slow crank or hard starting in the morning', likely: ['battery-weak', 'alternator'], severity: 'medium' },
    { id: 'battery-light', system: 'electrical', label: 'Battery warning light while driving', likely: ['alternator', 'wiring-fault'], severity: 'high' },
    { id: 'dim-lights', system: 'electrical', label: 'Dim or flickering headlights', likely: ['alternator', 'wiring-fault'], severity: 'low' },
    { id: 'jerky-shift', system: 'transmission', label: 'Jerky or late gear changes', likely: ['atf-old', 'mount-worn'], severity: 'medium' },
    { id: 'clutch-slip', system: 'transmission', label: 'Revs rise but the car does not pick up (manual)', likely: ['clutch-wear'], severity: 'high' },
    { id: 'pulls-left', system: 'steering', label: 'Car pulls left or right on a straight road', likely: ['alignment-off', 'tyre-damage'], severity: 'low' },
    { id: 'wheel-shake', system: 'steering', label: 'Steering wheel shakes at 60–80 km/h', likely: ['wheel-balance', 'tyre-damage'], severity: 'low' },
    { id: 'uneven-wear', system: 'steering', label: 'Tyres wearing on one edge', likely: ['alignment-off'], severity: 'low' },
    { id: 'heavy-steering', system: 'steering', label: 'Steering feels heavy or whines', likely: ['power-steering'], severity: 'medium' },
    { id: 'scratches', system: 'body', label: 'Scratches or scuffs on the paint', likely: ['paint-damage'], severity: 'low' },
    { id: 'dent', system: 'body', label: 'Dent on a door, bonnet or bumper', likely: ['panel-dent'], severity: 'low' },
    { id: 'rust-bubble', system: 'body', label: 'Rust bubbles near arches or doors', likely: ['rust-start'], severity: 'medium' }
  ];

  var services = [
    { id: 'brk-04', code: 'BRK-04', title: 'Brake pad + disc service (front)', titleBn: 'ব্রেক প্যাড ও ডিস্ক সার্ভিস', system: 'brakes', image: IMG.brake,
      priceFrom: 6500, priceTo: 14500, minutes: 120, warrantyMonths: 6, partsIncluded: true, popular: 96,
      summary: 'New front pads, disc skim or replacement, caliper slide-pin clean and grease, and a road test.',
      includes: ['Genuine-grade front brake pads', 'Disc skim, or new discs if below minimum thickness', 'Caliper slide pins cleaned and greased', 'Brake fluid level and condition check', 'Road test with the technician'],
      excludes: ['Rear brakes (priced separately)', 'Calipers, hoses or ABS sensors if found faulty'],
      compatible: ['Toyota Axio / Allion / Premio', 'Honda Vezel / Civic', 'Nissan X-Trail', 'Suzuki Swift', 'Hyundai Creta'],
      faq: [{ q: 'How long do new pads last in Dhaka traffic?', a: 'Usually 20,000–30,000 km with stop-start driving. We note the measured thickness on your report so you can plan the next change.' },
            { q: 'Do I always need new discs?', a: 'No. If the discs are above minimum thickness and not warped we skim them. You see the measurement before approving.' }] },
    { id: 'brk-07', code: 'BRK-07', title: 'Brake fluid flush + caliper service', titleBn: 'ব্রেক ফ্লুইড ও ক্যালিপার সার্ভিস', system: 'brakes', image: IMG.brake2,
      priceFrom: 3200, priceTo: 6800, minutes: 90, warrantyMonths: 6, partsIncluded: true, popular: 61,
      summary: 'Full DOT 4 fluid flush, bleeding of all four corners and service of sticking calipers.',
      includes: ['DOT 4 brake fluid (1 litre)', 'Bleeding of all four wheels', 'Caliper pistons and pins cleaned', 'Pedal feel and handbrake adjustment'],
      excludes: ['Master cylinder or caliper replacement'],
      compatible: ['All petrol, hybrid and diesel cars'],
      faq: [{ q: 'How often should brake fluid be changed?', a: 'Every two years or 40,000 km. Brake fluid absorbs moisture, which lowers its boiling point and causes a soft pedal.' }] },
    { id: 'eng-01', code: 'ENG-01', title: 'Engine diagnostics (scanner + inspection)', titleBn: 'ইঞ্জিন ডায়াগনস্টিকস', system: 'engine', image: IMG.diag,
      priceFrom: 1500, priceTo: 3500, minutes: 60, warrantyMonths: 0, partsIncluded: false, popular: 88,
      summary: 'OBD-II scan, live data review, visual and smoke-leak checks, and a written findings report on WhatsApp.',
      includes: ['Full OBD-II fault-code scan', 'Live sensor data review', 'Visual inspection of hoses, belts and wiring', 'Written findings with photos'],
      excludes: ['Repairs found during diagnosis (quoted separately)'],
      compatible: ['All cars from 1998 onward with OBD-II'],
      faq: [{ q: 'Is the diagnosis fee adjusted against the repair?', a: 'Yes. If you approve the repair with us, the diagnosis fee is deducted from the final bill.' }] },
    { id: 'eng-03', code: 'ENG-03', title: 'Tune-up: plugs, throttle + injector clean', titleBn: 'টিউন-আপ সার্ভিস', system: 'engine', image: IMG.diag2,
      priceFrom: 4800, priceTo: 11500, minutes: 150, warrantyMonths: 6, partsIncluded: true, popular: 74,
      summary: 'Iridium spark plugs, throttle body and injector cleaning, idle relearn and a fuel trim check.',
      includes: ['Iridium spark plugs (4 cyl.)', 'Throttle body clean', 'Injector cleaning (on-car)', 'Idle relearn and scan'],
      excludes: ['Ignition coils if faulty', 'Fuel pump or injector replacement'],
      compatible: ['Toyota Axio / Allion / Premio', 'Honda Grace / Civic', 'Suzuki Swift / Ciaz', 'Kia Rio'],
      faq: [{ q: 'Will a tune-up fix my fuel economy?', a: 'Often it helps when plugs or injectors are the cause. We check fuel trims before and after so you can see the difference.' }] },
    { id: 'eng-05', code: 'ENG-05', title: 'Oil leak repair (gaskets + seals)', titleBn: 'অয়েল লিক মেরামত', system: 'engine', image: IMG.oil2,
      priceFrom: 3500, priceTo: 16000, minutes: 240, warrantyMonths: 6, partsIncluded: true, popular: 40,
      summary: 'Engine degreased, leak traced with dye, then valve-cover, sump or seal replacement as approved.',
      includes: ['Engine bay degrease', 'UV dye leak trace', 'Gasket or seal replacement (one location)', 'Top-up of lost oil'],
      excludes: ['Crankshaft rear main seal (gearbox removal)', 'Head gasket'],
      compatible: ['Most petrol and diesel engines'],
      faq: [{ q: 'Why is the range so wide?', a: 'A valve-cover gasket is a quick job; a timing-cover seal takes much longer. The trace tells us which one before you approve.' }] },
    { id: 'eng-06', code: 'ENG-06', title: 'Cooling system service', titleBn: 'কুলিং সিস্টেম সার্ভিস', system: 'engine', image: IMG.diag2,
      priceFrom: 3000, priceTo: 9500, minutes: 120, warrantyMonths: 6, partsIncluded: true, popular: 58,
      summary: 'Pressure test, coolant flush, thermostat and radiator-fan check, hose replacement if needed.',
      includes: ['Cooling system pressure test', 'Long-life coolant flush and refill', 'Thermostat and fan relay check', 'Radiator cap test'],
      excludes: ['Radiator or water pump replacement'],
      compatible: ['All cars'],
      faq: [{ q: 'Can I keep driving if the car overheats?', a: 'No. Stop and switch off. Driving an overheating engine can warp the head. Send us a WhatsApp and we arrange a tow or pickup.' }] },
    { id: 'sus-02', code: 'SUS-02', title: 'Suspension + steering check and repair', titleBn: 'সাসপেনশন ও স্টিয়ারিং', system: 'suspension', image: IMG.suspension,
      priceFrom: 2500, priceTo: 18000, minutes: 180, warrantyMonths: 6, partsIncluded: true, popular: 82,
      summary: 'Lift inspection of links, bushes, ball joints, tie-rods and mounts; worn parts replaced on approval.',
      includes: ['Lift inspection with pry-bar test', 'Stabiliser links or bushes (up to two pairs)', 'Tie-rod end check', 'Torque to spec and road test'],
      excludes: ['Shock absorbers (see SUS-05)', 'Steering rack overhaul'],
      compatible: ['Toyota Axio / Allion / Premio', 'Honda Vezel', 'Nissan X-Trail', 'Mitsubishi Pajero Sport', 'Kia Sportage'],
      faq: [{ q: 'What does the range depend on?', a: 'A pair of stabiliser links is at the low end; control arms and mounts push it up. You approve each part after the lift inspection.' }] },
    { id: 'sus-05', code: 'SUS-05', title: 'Shock absorber replacement (pair)', titleBn: 'শক অ্যাবজর্বার পরিবর্তন', system: 'suspension', image: IMG.spring,
      priceFrom: 9000, priceTo: 26000, minutes: 180, warrantyMonths: 6, partsIncluded: true, popular: 55,
      summary: 'A matched pair of gas shocks or struts with new mounts and boots, plus an alignment check.',
      includes: ['Pair of gas shock absorbers or struts', 'Top mounts and dust boots', 'Alignment check after fitting'],
      excludes: ['Coil springs (if broken)', 'Full four-wheel alignment (TYR-01)'],
      compatible: ['Sedans, SUVs and microbuses'],
      faq: [{ q: 'Should shocks be changed in pairs?', a: 'Yes, always per axle, so both sides damp equally and the car stays stable under braking.' }] },
    { id: 'ac-01', code: 'AC-01', title: 'AC service: gas, leak test + cabin filter', titleBn: 'এসি সার্ভিস', system: 'ac', image: IMG.ac,
      priceFrom: 3500, priceTo: 7500, minutes: 90, warrantyMonths: 3, partsIncluded: true, popular: 92,
      summary: 'Recover and recharge refrigerant by weight, UV leak test, new cabin filter and vent temperature report.',
      includes: ['Refrigerant recovery and recharge by weight', 'UV dye leak test', 'New cabin air filter', 'Evaporator foam clean', 'Vent temperature before/after'],
      excludes: ['Compressor, condenser or valve replacement'],
      compatible: ['All R134a and R1234yf systems'],
      faq: [{ q: 'Why not just top up the gas?', a: 'A top-up hides a leak and the AC fails again in weeks. We weigh the charge and find the leak first.' }] },
    { id: 'ac-04', code: 'AC-04', title: 'AC compressor + electrical repair', titleBn: 'এসি কম্প্রেসর মেরামত', system: 'ac', image: IMG.vent,
      priceFrom: 6000, priceTo: 32000, minutes: 240, warrantyMonths: 3, partsIncluded: true, popular: 34,
      summary: 'Compressor clutch, relay and pressure-switch diagnosis; repair or replacement with a fresh charge.',
      includes: ['Electrical diagnosis of clutch and relays', 'Clutch coil repair or compressor replacement', 'System flush, vacuum and recharge'],
      excludes: ['Evaporator replacement (dashboard removal)'],
      compatible: ['Most Japanese and Korean cars'],
      faq: [{ q: 'Is a reconditioned compressor available?', a: 'Yes. We quote both reconditioned and new options, with their warranty, before you decide.' }] },
    { id: 'ele-02', code: 'ELE-02', title: 'Battery test + replacement', titleBn: 'ব্যাটারি টেস্ট ও পরিবর্তন', system: 'electrical', image: IMG.battery,
      priceFrom: 900, priceTo: 14500, minutes: 30, warrantyMonths: 12, partsIncluded: true, popular: 79,
      summary: 'Load and conductance test; if the battery fails, a new maintenance-free battery fitted with memory saver.',
      includes: ['Battery load and conductance test', 'Charging and starter draw test', 'Maintenance-free battery (if needed)', 'Terminal clean and memory saver'],
      excludes: ['Alternator repair (ELE-04)'],
      compatible: ['All 12V cars, hybrids (auxiliary battery)'],
      faq: [{ q: 'Why does the price go from ৳900?', a: '৳900 is the test only. A battery is added only if it fails the test and you approve it.' }] },
    { id: 'ele-04', code: 'ELE-04', title: 'Charging + wiring fault repair', titleBn: 'চার্জিং ও ওয়্যারিং মেরামত', system: 'electrical', image: IMG.electrical,
      priceFrom: 2000, priceTo: 15000, minutes: 150, warrantyMonths: 6, partsIncluded: true, popular: 37,
      summary: 'Alternator output, parasitic drain and wiring faults traced with a multimeter and repaired.',
      includes: ['Alternator output and ripple test', 'Parasitic drain test', 'Fuse, earth and connector repair'],
      excludes: ['ECU repair', 'Full wiring-loom replacement'],
      compatible: ['All cars'],
      faq: [{ q: 'My battery dies overnight. Is it the battery?', a: 'Not always. A drain test tells us whether something stays on after you lock the car.' }] },
    { id: 'trn-02', code: 'TRN-02', title: 'Automatic transmission fluid service', titleBn: 'ট্রান্সমিশন ফ্লুইড সার্ভিস', system: 'transmission', image: IMG.under,
      priceFrom: 4500, priceTo: 12000, minutes: 120, warrantyMonths: 6, partsIncluded: true, popular: 63,
      summary: 'Correct-spec ATF or CVT fluid drain and refill, filter where serviceable, and an adaptive reset.',
      includes: ['OEM-spec ATF / CVT fluid', 'Pan gasket and filter where serviceable', 'Fluid level by temperature', 'Adaptive values reset and road test'],
      excludes: ['Valve body or internal gearbox repair'],
      compatible: ['Toyota CVT (Axio, Allion, Premio)', 'Honda CVT (Vezel, Grace)', 'Nissan X-Trail CVT'],
      faq: [{ q: 'Is a gearbox flush safe?', a: 'We do a drain-and-fill with the correct fluid, not a pressure flush, which is the safer method for high-mileage gearboxes.' }] },
    { id: 'trn-04', code: 'TRN-04', title: 'Clutch kit replacement (manual)', titleBn: 'ক্লাচ কিট পরিবর্তন', system: 'transmission', image: IMG.under,
      priceFrom: 14000, priceTo: 32000, minutes: 360, warrantyMonths: 6, partsIncluded: true, popular: 21,
      summary: 'Clutch plate, pressure plate and release bearing, with flywheel inspection and gearbox oil.',
      includes: ['Three-piece clutch kit', 'Flywheel inspection', 'Gearbox oil', 'Clutch hydraulic bleed'],
      excludes: ['Flywheel resurfacing or replacement'],
      compatible: ['Manual Suzuki Swift', 'Toyota Hiace', 'Mitsubishi Attrage'],
      faq: [{ q: 'How long does a clutch job take?', a: 'Usually the same day if parts are in stock. We confirm timing on WhatsApp after inspection.' }] },
    { id: 'tyr-01', code: 'TYR-01', title: 'Wheel alignment + balancing (4 wheels)', titleBn: 'হুইল অ্যালাইনমেন্ট ও ব্যালান্সিং', system: 'steering', image: IMG.wheel,
      priceFrom: 1800, priceTo: 3800, minutes: 60, warrantyMonths: 1, partsIncluded: false, popular: 90,
      summary: 'Computerised four-wheel alignment with a before/after printout and dynamic balancing of all wheels.',
      includes: ['Four-wheel computerised alignment', 'Before/after printout on WhatsApp', 'Dynamic balancing of 4 wheels', 'Tyre pressure set'],
      excludes: ['Wheel weights above 120 g per wheel', 'Steering parts if worn'],
      compatible: ['All cars up to 20-inch wheels'],
      faq: [{ q: 'How often do I need alignment?', a: 'Every 10,000 km, after new tyres, or after a hard pothole hit.' }] },
    { id: 'tyr-03', code: 'TYR-03', title: 'Tyre replacement + puncture repair', titleBn: 'টায়ার পরিবর্তন', system: 'steering', image: IMG.tyre,
      priceFrom: 600, priceTo: 52000, minutes: 45, warrantyMonths: 0, partsIncluded: true, popular: 66,
      summary: 'Plug-patch puncture repair or new tyres (pair or set) with fitting, valves and balancing.',
      includes: ['Mushroom plug-patch repair', 'New tyres on approval (brand options quoted)', 'New valves and balancing'],
      excludes: ['Alloy wheel straightening'],
      compatible: ['All passenger tyres'],
      faq: [{ q: 'Which brands do you fit?', a: 'We quote two or three brand options at different prices, with their manufacturing date, before fitting.' }] },
    { id: 'bdy-01', code: 'BDY-01', title: 'Scratch repair + machine polish', titleBn: 'স্ক্র্যাচ রিপেয়ার ও পলিশ', system: 'body', image: IMG.body,
      priceFrom: 2500, priceTo: 9000, minutes: 180, warrantyMonths: 3, partsIncluded: true, popular: 57,
      summary: 'Paint correction for light scratches and swirls, touch-up of chips, and a protective sealant.',
      includes: ['Two-stage machine polish', 'Touch-up of stone chips', 'Paint sealant'],
      excludes: ['Scratches through to bare metal (needs BDY-03)'],
      compatible: ['All cars'],
      faq: [{ q: 'Will every scratch disappear?', a: 'Scratches in the clear coat usually polish out. If your fingernail catches, the panel may need paint.' }] },
    { id: 'bdy-03', code: 'BDY-03', title: 'Dent + panel paint (per panel)', titleBn: 'ডেন্ট ও প্যানেল পেইন্ট', system: 'body', image: IMG.body,
      priceFrom: 6500, priceTo: 16000, minutes: 1440, warrantyMonths: 6, partsIncluded: true, popular: 49,
      summary: 'Dent pulling, filler, primer, computer colour match and a booth-baked two-pack paint per panel.',
      includes: ['Dent repair and rust treatment', 'Computer colour match', 'Booth-baked 2K paint and clear coat', 'Blending into neighbouring panels'],
      excludes: ['Panel replacement', 'Chassis straightening'],
      compatible: ['All cars'],
      faq: [{ q: 'How long does panel paint take?', a: 'About 24 hours of workshop time per panel, including curing. We share progress photos on WhatsApp.' }] },
    { id: 'ins-01', code: 'INS-01', title: 'Pre-purchase inspection (150 points)', titleBn: 'গাড়ি কেনার আগে পরিদর্শন', system: 'engine', image: IMG.inspection,
      priceFrom: 3500, priceTo: 5500, minutes: 120, warrantyMonths: 0, partsIncluded: false, popular: 71,
      summary: 'An independent 150-point check of a car you plan to buy: scan, paint-depth, lift inspection and road test.',
      includes: ['OBD scan and mileage plausibility', 'Paint-depth readings on every panel', 'Lift inspection of underbody and suspension', 'Road test and written report with photos'],
      excludes: ['Ownership or paper verification'],
      compatible: ['Any car, at our workshop or the seller’s location'],
      faq: [{ q: 'Can you come to the seller?', a: 'Yes, inside our pickup areas for the same fee. Some lift checks then happen with a mobile jack only.' }] }
  ];

  var packages = [
    { id: 'basic', name: 'Basic', price: 4900, km: '5,000 km', minutes: 75, warrantyMonths: 3, popular: false,
      blurb: 'The essentials between full services.',
      items: ['Engine oil (synthetic blend, up to 4 L)', 'Oil filter', 'Fluids check and top-up', 'Brake inspection', 'Tyre pressure and rotation check', '25-point check'] },
    { id: 'standard', name: 'Standard', price: 8900, km: '10,000 km', minutes: 120, warrantyMonths: 6, popular: true,
      blurb: 'Our most booked service for daily city drivers.',
      items: ['Engine oil (fully synthetic, up to 4 L)', 'Oil filter', 'Air filter', 'Cabin filter', 'Fluids check and top-up', 'Brake inspection and clean', 'Wheel balancing', '40-point check', 'Scanner health check'] },
    { id: 'full', name: 'Full', price: 15900, km: '40,000 km', minutes: 240, warrantyMonths: 6, popular: false,
      blurb: 'A major service with plugs, fluids and a full scan.',
      items: ['Engine oil (fully synthetic, up to 4 L)', 'Oil filter', 'Air filter', 'Cabin filter', 'Iridium spark plugs', 'Brake fluid flush', 'Coolant check and top-up', 'Brake inspection and clean', 'Wheel alignment and balancing', '60-point check', 'Scanner health check', 'Throttle body clean'] }
  ];
  var packageMatrix = [
    'Engine oil (synthetic blend, up to 4 L)', 'Engine oil (fully synthetic, up to 4 L)', 'Oil filter', 'Air filter', 'Cabin filter', 'Iridium spark plugs',
    'Brake fluid flush', 'Fluids check and top-up', 'Coolant check and top-up', 'Brake inspection', 'Brake inspection and clean', 'Tyre pressure and rotation check',
    'Wheel balancing', 'Wheel alignment and balancing', 'Throttle body clean', 'Scanner health check', '25-point check', '40-point check', '60-point check'
  ];

  var reviews = [
    { name: 'Farhan Rahman', car: 'Toyota Axio 2016', service: 'Brake pad + disc service', rating: 5, date: '2026-11-18', text: 'They sent photos of the old pads next to a ruler before touching anything. Final bill was inside the range they quoted on WhatsApp.' },
    { name: 'Nusrat Jahan', car: 'Honda Vezel 2018', service: 'AC service', rating: 5, date: '2026-10-29', text: 'AC was blowing warm for months. They found a leak at the condenser pipe instead of just adding gas. Ice-cold now, and they showed the vent reading.' },
    { name: 'Tanvir Hossain', car: 'Nissan X-Trail 2015', service: 'Suspension check', rating: 4, date: '2026-10-07', text: 'Clear explanation of which bushes were worn and which could wait. Pickup from Uttara was on time. Took one day longer for a part, but they told me early.' },
    { name: 'Shahnaz Akter', car: 'Suzuki Swift 2019', service: 'Standard package', rating: 5, date: '2026-09-21', text: 'Booked at night, car was picked up at 9:30 next morning and back by evening with a photo report and the old filters in a bag.' },
    { name: 'Rafiq Uddin', car: 'Toyota Hiace 2014', service: 'Clutch kit replacement', rating: 5, date: '2026-09-02', text: 'Our office microbus was back on the road the same day. They called before ordering the flywheel to explain it did not need replacing.' },
    { name: 'Mehnaz Kabir', car: 'Hyundai Creta 2021', service: 'Pre-purchase inspection', rating: 5, date: '2026-08-14', text: 'The paint-depth report showed two repainted panels the seller did not mention. Saved me from a bad deal.' },
    { name: 'Arif Chowdhury', car: 'Mitsubishi Pajero Sport 2017', service: 'Engine diagnostics', rating: 4, date: '2026-07-30', text: 'Check-engine light traced to an O2 sensor. Fee was adjusted against the repair as promised.' }
  ];

  var faqs = [
    { q: 'What warranty do I get?', a: 'Labour is covered for ' + 'six months and parts for three months, unless a service page shows otherwise. You receive a warranty card on WhatsApp with your reference ID.' },
    { q: 'Do you use genuine parts?', a: 'We quote genuine (OEM) and genuine-grade options where both exist, with brand, origin and price. You choose before we order.' },
    { q: 'How does free pickup work?', a: 'Inside our pickup areas a driver with a trade plate and insurance collects the car at your slot and returns it after the work. Outside the areas a small fee applies, shown before you book.' },
    { q: 'When and how do I pay?', a: 'Nothing is charged on this website. You pay after the work is done and you have seen the photo report, by cash, card at the workshop, or mobile banking.' },
    { q: 'How long will the work take?', a: 'Most services finish the same day. Parts on order or body work can take longer; we confirm timing on WhatsApp after inspection and never promise a time we cannot keep.' },
    { q: 'Can I get a second opinion here?', a: 'Yes. Send us another garage’s quote and photos on WhatsApp. We inspect and tell you honestly what is needed now and what can wait.' }
  ];

  var equipment = [
    { icon: 'scan-line', name: 'Diagnostic scanner', note: 'Dealer-level OBD-II with live data' },
    { icon: 'arrow-up-from-line', name: 'Two-post lifts ×4', note: 'Underbody inspection on every job' },
    { icon: 'crosshair', name: 'Computerised wheel aligner', note: 'Before/after printout' },
    { icon: 'snowflake', name: 'AC recovery machine', note: 'Refrigerant charged by weight' },
    { icon: 'spray-can', name: 'Down-draft paint booth', note: 'Baked 2K paint finish' },
    { icon: 'battery-charging', name: 'Battery analyser', note: 'Load and conductance testing' }
  ];

  var technicians = [
    { name: 'Md. Kamrul Hasan', role: 'Lead technician', years: 17, cert: 'Toyota-trained · hybrid systems', image: IMG.tech }
  ];

  var areaPins = [
    { name: 'Uttara', x: 52, y: 10 }, { name: 'Savar', x: 12, y: 40 }, { name: 'Mirpur', x: 36, y: 30 }, { name: 'Bashundhara', x: 66, y: 32 },
    { name: 'Banani', x: 55, y: 40 }, { name: 'Gulshan', x: 64, y: 45 }, { name: 'Badda', x: 74, y: 52 }, { name: 'Mohammadpur', x: 32, y: 52 },
    { name: 'Rampura', x: 72, y: 62 }, { name: 'Dhanmondi', x: 40, y: 64 }, { name: 'Motijheel', x: 60, y: 76 }, { name: 'Jatrabari', x: 70, y: 88 }
  ];

  var districts = ['Dhaka', 'Gazipur', 'Narayanganj', 'Munshiganj', 'Manikganj', 'Narsingdi'];

  window.DATA = {
    IMG: IMG, vehicleClasses: vehicleClasses, brands: brands, systems: systems, causes: causes, symptoms: symptoms,
    services: services, packages: packages, packageMatrix: packageMatrix, areas: CONFIG.pickup.areas, reviews: reviews,
    faqs: faqs, equipment: equipment, technicians: technicians, areaPins: areaPins, districts: districts
  };
})();
