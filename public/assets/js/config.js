/* =========================================================================
   Owner settings. Edit only this file for brand, WhatsApp, fees and rates.
   Every page reads these values through CONFIG; nothing is hard-coded elsewhere.
   ========================================================================= */
const CONFIG = {
  brandName: 'Bay Seven Auto Works',
  brandShort: 'BAY7',
  tagline: 'Written estimate. Photo proof. No surprises.',
  refPrefix: 'AW',
  whatsappNumber: '8801711000777',          // international format, no + or spaces
  currency: '৳',
  email: 'service@bayseven.example',
  workshop: {
    address: 'Plot 14, Road 3, Tejgaon I/A, Dhaka 1208',
    hours: 'Sat–Thu 09:00–19:00 · Fri closed',
    phone: '01711-000777',
    mapUrl: 'https://maps.google.com/?q=Tejgaon+Industrial+Area+Dhaka'
  },
  pickup: {
    free: true,
    areas: ['Dhanmondi', 'Mohammadpur', 'Mirpur', 'Uttara', 'Banani', 'Gulshan', 'Bashundhara', 'Badda', 'Rampura', 'Motijheel', 'Jatrabari', 'Savar'],
    feeOutside: 500,
    maxKm: 15
  },
  fees: { inspection: 500, expressSameDay: 800, pickupOutsideArea: 500 },
  warranty: { labourMonths: 6, partsMonths: 3 },
  estimate: { labourRatePerHour: 900, vatPercent: 0 },   // keep VAT at 0 unless the owner sets it
  slots: [
    { id: 'morning', label: '09–12' },
    { id: 'midday', label: '12–16' },
    { id: 'evening', label: '16–19' }
  ],
  closedWeekdays: [5],        // 0 = Sunday … 5 = Friday
  bookingDaysAhead: 21,
  social: {
    facebook: 'https://facebook.com/',
    instagram: 'https://instagram.com/',
    youtube: 'https://youtube.com/',
    tiktok: 'https://tiktok.com/'
  },
  storageKeys: { draft: 'aw.draft.v1', vehicle: 'aw.vehicle.v1', history: 'aw.history.v1', theme: 'aw.theme.v1', recent: 'aw.recent.v1', diagnosis: 'aw.diagnosis.v1', tipSeen: 'aw.tip.v1' }
};
