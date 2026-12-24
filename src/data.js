// Demo data and all pure logic (scoring, safety, matching). No React in here.

export const HOUR = 3_600_000
const DAY = 24 * HOUR
export const CO2_PER_MEAL = 2.5
export const REROUTE_HOURS = 0.5
const URGENT_HOURS = 2

// Total hours cooked food may be held. Cautious demo limits, to be approved by
// a food safety expert before real use. See specs/001-real-food-scan/research.md.
export const STORAGE = [
  { id: 'room', label: 'Room temperature', limit: 4 },
  { id: 'hot', label: 'Kept hot', limit: 6 },
  { id: 'fridge', label: 'Refrigerated', limit: 24 },
]

// Safe hours come only from facts the donor gives. AI never adds hours.
export function safeHoursOf({ preppedAt, storage, spoiled }, now) {
  if (spoiled || preppedAt == null) return 0
  const { limit } = STORAGE.find((s) => s.id === storage)
  return Math.max(0, limit - Math.max(0, (now - preppedAt) / HOUR))
}

export const DONOR_TYPES = ['Home', 'Restaurant', 'Banquet Hall', 'Factory Cafeteria', 'Shop / Bakery', 'Other']

// Approximate centre of each area; enough to find the nearest NGO.
export const AREAS = [
  { id: 'clifton', name: 'Clifton', lat: 24.829, lng: 67.022 },
  { id: 'dha', name: 'DHA / Defence', lat: 24.804, lng: 67.066 },
  { id: 'fb-area', name: 'Federal B Area', lat: 24.935, lng: 67.075 },
  { id: 'johar', name: 'Gulistan-e-Johar', lat: 24.913, lng: 67.128 },
  { id: 'gulshan-e-iqbal', name: 'Gulshan-e-Iqbal', lat: 24.918, lng: 67.097 },
  { id: 'korangi', name: 'Korangi', lat: 24.834, lng: 67.127 },
  { id: 'landhi', name: 'Landhi', lat: 24.852, lng: 67.172 },
  { id: 'lyari', name: 'Lyari', lat: 24.872, lng: 66.995 },
  { id: 'malir', name: 'Malir', lat: 24.893, lng: 67.195 },
  { id: 'nazimabad', name: 'Nazimabad', lat: 24.912, lng: 67.032 },
  { id: 'north-nazimabad', name: 'North Nazimabad', lat: 24.946, lng: 67.053 },
  { id: 'orangi', name: 'Orangi Town', lat: 24.948, lng: 66.998 },
  { id: 'pechs', name: 'PECHS', lat: 24.868, lng: 67.06 },
  { id: 'saddar', name: 'Saddar', lat: 24.858, lng: 67.017 },
]
export const VENUES = [
  { id: 'noor', name: 'Noor Mahal Banquet', source: 'Banquet Hall', area: 'North Nazimabad', lat: 24.946, lng: 67.053 },
  { id: 'gulshan', name: 'Gulshan Grand Marquee', source: 'Banquet Hall', area: 'Gulshan-e-Iqbal', lat: 24.918, lng: 67.097 },
  { id: 'boat', name: 'Boat Basin Grill House', source: 'Restaurant', area: 'Clifton', lat: 24.829, lng: 67.022 },
  { id: 'saddar', name: 'Saddar Karahi Point', source: 'Restaurant', area: 'Saddar', lat: 24.858, lng: 67.017 },
  { id: 'korangi', name: 'Indus Garments Cafeteria', source: 'Factory Cafeteria', area: 'Korangi', lat: 24.834, lng: 67.127 },
]

// Real places in Karachi that give free meals. Sources are in specs/003-nearby-ngos/research.md.
// Positions are approximate. `capacity` is a demo number, not a figure from the NGO.
export const HUBS = [
  { id: 'saylani-head', name: 'Saylani Welfare', area: 'Bahadurabad', address: 'A-25, Bahadurabad Chowrangi', phone: '021 111 729 526', lat: 24.8825, lng: 67.0671, capacity: 450 },
  { id: 'saylani-tipu', name: 'Saylani Dastarkhwan', area: 'Tipu Sultan Road', address: '23, Tipu Sultan Road', phone: '021 111 729 526', lat: 24.8714, lng: 67.0789, capacity: 300 },
  { id: 'jdc-numaish', name: 'JDC Dastarkhwan', area: 'Numaish', address: 'Numaish Chowrangi, M.A. Jinnah Road', phone: '021 36341059', lat: 24.872, lng: 67.0352, capacity: 400 },
  { id: 'jdc-johar', name: 'JDC Dastarkhwan', area: 'Gulistan-e-Johar', address: 'Johar Chowrangi', phone: '021 36341059', lat: 24.91, lng: 67.1284, capacity: 300 },
  { id: 'jdc-expo', name: 'JDC Dastarkhwan', area: 'Gulshan-e-Iqbal', address: 'Expo Centre, University Road', phone: '021 36341059', lat: 24.9011, lng: 67.0775, capacity: 300 },
  { id: 'jdc-sohrab', name: 'JDC Dastarkhwan', area: 'Gulberg Town', address: 'Sohrab Goth', phone: '021 36341059', lat: 24.9505, lng: 67.0897, capacity: 300 },
  { id: 'alamgir', name: 'Alamgir Kitchen House', area: 'Bahadurabad', address: 'Alamgir Masjid, Alamgir Road', phone: '021 111 153 153', lat: 24.8849, lng: 67.0632, capacity: 350, collects: true },
  { id: 'edhi-head', name: 'Edhi Foundation', area: 'Mithadar', address: 'Sarafa Bazar, Boulton Market', phone: '021 32413232', lat: 24.8537, lng: 67.0014, capacity: 400 },
  { id: 'chhipa-ftc', name: 'Chhipa Dastarkhwan', area: 'Shahrah-e-Faisal', address: 'Chhipa head office, opposite FTC', phone: '021 111 111 134', lat: 24.8583, lng: 67.0522, capacity: 400 },
]

export const COMPOST_SITES = [
  { id: 'c-landhi', name: 'Landhi Cattle Feed Point', area: 'Landhi', lat: 24.846, lng: 67.185, capacity: 2000 },
  { id: 'c-site', name: 'SITE Compost Unit', area: 'SITE Area', lat: 24.905, lng: 67.0, capacity: 2000 },
]

// Offline samples, always labelled as samples on screen.
export const SAMPLES = [
  { id: 'biryani', art: 'biryani', foodType: 'Chicken Biryani', servings: 120, preppedHoursAgo: 3, storage: 'room', tags: ['Halal', 'Mild Spice'], venueId: 'noor' },
  { id: 'buffet', art: 'buffet', foodType: 'Mixed Curries & Naan', servings: 65, preppedHoursAgo: 1.2, storage: 'room', tags: ['Halal', 'Medium Spice', 'Contains Gluten'], venueId: 'gulshan' },
]

export const VOICE = {
  transcript: '2 daig biryani North Nazimabad hall se ready hain',
  fill: { foodType: 'Chicken Biryani', servings: 120, preppedHoursAgo: 1.5, storage: 'room', tags: ['Halal', 'Medium Spice'], venueId: 'noor' },
}

const byId = (list, id) => list.find((x) => x.id === id)
export const venueById = (id) => byId(VENUES, id)
export const areaByName = (name) => AREAS.find((a) => a.name === name)

// The area around a position, or null when it is outside Karachi.
export function areaNear(spot) {
  const { site, km } = nearest(spot, AREAS)
  return km <= 25 ? site : null
}

// Free-food NGOs, nearest first. Without a starting place there is no distance.
export const nearbyNgos = (from) =>
  from ? HUBS.map((site) => ({ site, km: roadKm(from, site) })).sort((a, b) => a.km - b.km) : HUBS.map((site) => ({ site, km: null }))

// Ride apps that work in Karachi, checked on 25 December 2026. Careem and Uber have closed their rides in Pakistan.
// The last two need no app: the NGO collects the food, or the donor takes it.
export const SEND_METHODS = [
  { id: 'bykea', url: 'https://bykea.com/' },
  { id: 'indrive', url: 'https://indrive.com/en-pk' },
  { id: 'yango', url: 'https://delivery.yango.com/pk-en/' },
  { id: 'ngo' },
  { id: 'self' },
]

// Several foods are kept as one text, such as "Biryani, Daal".
export const splitFoods = (text) => text.split(',').map((x) => x.trim()).filter(Boolean)
export function toggleFood(text, food) {
  const list = splitFoods(text)
  return (list.includes(food) ? list.filter((x) => x !== food) : [...list, food]).join(', ')
}

export const telLink = (phone) => `tel:${phone.replace(/[^\d+]/g, '')}`
export const mapLink = (ngo) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${ngo.name}, ${ngo.address}, Karachi`)}`

// Where a donation comes from. A known business keeps its own record.
// `spot` is the donor's exact position, when they chose to share it.
export function donorPlace({ donorType, name, areaId, spot }) {
  const area = byId(AREAS, areaId)
  const label = name.trim() || 'Home donor'
  const known = VENUES.find((v) => v.source === donorType && v.name === label && v.area === area.name)
  const { lat, lng } = spot ?? known ?? area
  return { id: known?.id ?? `${donorType}:${label}:${area.id}`.toLowerCase(), name: label, source: donorType, area: area.name, lat, lng }
}

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n))

// Straight-line distance times a road-winding factor.
export function roadKm(a, b) {
  const rad = Math.PI / 180
  const h =
    Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2
  return Math.round(12742 * Math.asin(Math.sqrt(h)) * 1.35 * 10) / 10
}
export const etaMinutes = (km) => Math.round((km / 22) * 60 + 4)

export function safetyOf(hours) {
  if (hours <= REROUTE_HOURS) return { level: 'red', label: 'Compost / feed', route: 'ANIMAL_FEED_COMPOST' }
  if (hours <= URGENT_HOURS) return { level: 'yellow', label: 'Urgent', route: 'HUMAN_WELFARE' }
  return { level: 'green', label: 'Fresh', route: 'HUMAN_WELFARE' }
}

// Urgency 45 + quantity 35 + distance 20. Food past the human-safe window
// scores no urgency, so it never outranks meals that people can still eat.
export function priorityOf({ hours, servings, km }) {
  const rerouted = hours <= REROUTE_HOURS
  const parts = [
    {
      key: 'Urgency', max: 45,
      value: rerouted ? 0 : Math.round(45 * (1 - clamp((hours - REROUTE_HOURS) / 5.5, 0, 1))),
      why: rerouted ? 'Past the human-safe window' : `${formatHours(hours)} safe to eat`,
    },
    { key: 'Meal quantity', max: 35, value: Math.round(35 * clamp(servings / 140, 0, 1)), why: `${servings} meals` },
    { key: 'Distance', max: 20, value: Math.round(20 * (1 - clamp(km / 15, 0, 1))), why: `${km} km to hub` },
  ]
  const score = parts.reduce((s, p) => s + p.value, 0)
  const band = rerouted ? 'REROUTED' : score >= 75 ? 'HIGH PRIORITY' : score >= 50 ? 'MEDIUM PRIORITY' : 'LOW PRIORITY'
  return { score, band, parts }
}

export function formatHours(hours) {
  const m = Math.max(0, Math.round(hours * 60))
  return m >= 60 ? `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m` : `${m}m`
}

export const nearest = (venue, sites) =>
  sites.map((s) => ({ site: s, km: roadKm(venue, s) })).sort((a, b) => a.km - b.km)[0]

// Free places at a hub: today's capacity minus meals already heading there.
export function freeCapacity(hub, donations, exceptId) {
  return hub.capacity - donations.filter((d) => d.hubId === hub.id && d.id !== exceptId && d.outcome !== 'compost')
    .reduce((s, d) => s + d.servings, 0)
}

// NGOs for this food: nearest first, with those that may be full at the end.
export const rankHubs = (venue, servings, donations) =>
  nearbyNgos(venue)
    .map(({ site, km }) => ({ site, km, fits: freeCapacity(site, donations) >= servings }))
    .sort((a, b) => b.fits - a.fits || a.km - b.km)
export const pickHub = (venue, servings, donations) => rankHubs(venue, servings, donations)[0].site

// Everything the screens show about a donation at a given moment.
export function enrich(d, now, donations) {
  const { venue } = d
  const hours = Math.max(0, (d.safeUntil - now) / HOUR)
  const safety = safetyOf(hours)
  const compost = safety.route === 'ANIMAL_FEED_COMPOST'
  const { site: hub, km } = compost
    ? nearest(venue, COMPOST_SITES)
    : { site: byId(HUBS, d.hubId), km: roadKm(venue, byId(HUBS, d.hubId)) }
  return {
    ...d, hours, safety, compost, hub, km,
    eta: etaMinutes(km),
    free: compost ? hub.capacity : freeCapacity(hub, donations, d.id),
    priority: priorityOf({ hours, servings: d.servings, km }),
  }
}

export function newOtp(donations) {
  let otp
  do otp = String(1000 + Math.floor(Math.random() * 9000))
  while (donations.some((d) => d.otp === otp))
  return otp
}

export function createDonation(form, donations, now) {
  const venue = donorPlace(form)
  return {
    id: 'KH-' + (1043 + donations.length),
    venue, address: form.address.trim(), phone: form.phone.trim(), method: null,
    foodType: form.foodType.trim(), servings: form.servings, tags: form.tags, art: form.art, photo: form.photo,
    preppedAt: form.preppedAt, safeUntil: now + safeHoursOf(form, now) * HOUR,
    hubId: form.hubId ?? pickHub(venue, form.servings, donations).id,
    otp: newOtp(donations), status: 'open', createdAt: now,
  }
}

export function seedDonations(now) {
  const make = (id, venueId, foodType, servings, tags, art, safeHours, preppedAgo, otp, status = 'open') => ({
    id, venue: venueById(venueId), address: 'Main gate', phone: '', method: status === 'open' ? null : 'ngo', foodType, servings, tags, art, otp, status,
    hubId: pickHub(venueById(venueId), servings, []).id,
    preppedAt: now - preppedAgo * HOUR, safeUntil: now + safeHours * HOUR, createdAt: now - 0.3 * HOUR,
  })
  return [
    make('KH-1042', 'noor', 'Chicken Qorma & Rice', 110, ['Halal', 'Medium Spice'], 'buffet', 1.2, 2.8, '4821'),
    make('KH-1041', 'korangi', 'Daal Chawal', 85, ['Halal', 'Vegetarian', 'Mild Spice'], 'buffet', 3.1, 0.9, '7316'),
    make('KH-1040', 'gulshan', 'Chicken Biryani', 140, ['Halal', 'Mild Spice'], 'biryani', 1.7, 2.3, '2954', 'accepted'),
    make('KH-1039', 'saddar', 'Mixed Salad & Raita', 30, ['Vegetarian', 'Contains Dairy'], null, 0.35, 4.6, '6087'),
  ]
}

// Completed deliveries over the last 30 days: [days ago, venue, meals].
const HISTORY = [
  [0, 'korangi', 90], [0, 'noor', 135], [1, 'gulshan', 210], [1, 'boat', 45], [2, 'noor', 180], [3, 'korangi', 95],
  [3, 'saddar', 60], [4, 'gulshan', 160], [5, 'noor', 240], [5, 'boat', 55], [6, 'korangi', 110], [6, 'gulshan', 125],
  [8, 'noor', 220], [10, 'gulshan', 190], [11, 'korangi', 105], [13, 'saddar', 70], [15, 'noor', 260], [17, 'boat', 65],
  [18, 'gulshan', 230], [20, 'korangi', 100], [22, 'noor', 195], [24, 'saddar', 50], [26, 'gulshan', 175], [28, 'korangi', 115],
]
export const seedHistory = (now) =>
  HISTORY.map(([days, venueId, meals], i) => ({ id: 'past-' + i, venue: venueById(venueId), meals, at: now - days * DAY, compost: false }))

export const SEED_REROUTED = 3

export function mealsByDay(log, now) {
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(now)
    day.setDate(day.getDate() - (6 - i))
    const key = day.toDateString()
    return {
      label: i === 6 ? 'Today' : day.toLocaleDateString('en-GB', { weekday: 'short' }),
      meals: log.filter((x) => !x.compost && new Date(x.at).toDateString() === key).reduce((s, x) => s + x.meals, 0),
    }
  })
}

// Homes are grouped, so no private person's name appears on the dashboard.
const HOMES = { id: 'home', name: 'Home donors', area: 'Karachi' }

export function mealsByDonor(log) {
  const totals = new Map(VENUES.map((venue) => [venue.id, { venue, meals: 0 }]))
  for (const { venue: from, meals, compost } of log) {
    if (compost) continue
    const venue = from.source === 'Home' ? HOMES : from
    if (!totals.has(venue.id)) totals.set(venue.id, { venue, meals: 0 })
    totals.get(venue.id).meals += meals
  }
  return [...totals.values()].sort((a, b) => b.meals - a.meals)
}
// Stable ID: the same venue, day and total always give the same code.
export function verificationId(venueId, meals, now) {
  const date = new Date(now)
  const stamp = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`
  let h = 2166136261
  for (const c of venueId + meals + stamp) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return `KH-${stamp}-${(h >>> 0).toString(16).toUpperCase().padStart(8, '0').slice(0, 6)}`
}

export const num = (n) => Math.round(n).toLocaleString('en-US')
export const clock = (t) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
