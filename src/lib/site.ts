export const SITE = {
  name: 'Solari Sea Safari',
  url: 'https://solariseasafari.ae',
  phone: '+971508262185',
  phoneDisplay: '+971 50 826 2185',
  whatsapp: '971508262185',
  email: 'operation@solariseasafari.ae',
  marketingEmail: 'marketing@solariseasafari.ae',
  instagram: 'https://www.instagram.com/solariseasafaridubai/',
  address: 'JBR Beachfront, Dubai, United Arab Emirates',
  addressNote: 'Positioned on the JBR beachfront beside Sheraton Jumeirah Beach Resort, looking across toward Bluewaters Island.',
  meetingPointNote: 'Exact meeting pin and boarding instructions are shared by our team upon booking confirmation.',
  scheduleNote: 'Beach sunbed access opens from 10:00 GST; the afternoon sea safari boat departure leads into sunset, buffet dinner, and evening entertainment (approx. 6 hours).',
  experience: {
    name: 'Full Day Experience',
    price: 500,
    currency: 'AED',
  },
  mapQuery: 'Sheraton Jumeirah Beach Resort, Dubai',
} as const;

export const INCLUSIONS = [
  'Beach bed and umbrella access',
  'Solari Beach Camp access at JBR',
  'Sea safari coastal boat journey along the JBR shoreline',
  'Open-air BBQ buffet dinner by the water',
  'Live evening entertainment — drummers, dancers and fire performers',
  'Soft drinks, tea and coffee included throughout',
] as const;

export const EXCLUSIONS = [
  'Alcoholic beverages (available to purchase on-site for guests aged 21+)',
  'Hotel pick-up and drop-off (unless arranged separately with the reservations team)',
] as const;

export const JOURNEY = [
  {
    n: '01',
    title: 'On the Water',
    img: '/assets/journey-water.webp',
    alt: 'Luxury yacht cruising along the JBR Dubai coastline toward Bluewaters Island',
    text: 'The skyline opens up and the breeze arrives. Begin with a coastal boat journey from JBR — your route and boarding point are confirmed when you book.',
  },
  {
    n: '02',
    title: 'Golden Hour',
    img: '/assets/journey-golden-hour.webp',
    alt: 'Solari beachfront camp timber pergolas and linen lounge seating at golden hour in JBR',
    text: 'Settle into the camp as daylight softens. Timber pergolas, soft seating, sand underfoot and a view worth lingering over.',
  },
  {
    n: '03',
    title: 'Around the Table',
    img: '/assets/journey-table.webp',
    alt: 'Open-air beachfront buffet dinner with warm lanterns beside the Arabian Gulf at dusk',
    text: 'Gather for a buffet dinner with the sea still close by. Share dietary needs when booking and confirm the current menu with the team.',
  },
  {
    n: '04',
    title: 'After Dark',
    img: '/assets/journey-after-dark.webp',
    alt: 'Live drummers, dancers and fire performers illuminating Solari Beach Camp after dark',
    text: 'The lights come on and the evening continues — drummers, dancers and fire performers bring the camp to life after dark.',
  },
] as const;

export const FAQS = [
  {
    q: 'How long is the Full Day Experience and what are the timings?',
    a: 'The core sea-and-shore experience runs approximately 6 hours from afternoon check-in into the evening show. Full-day beach bed and umbrella access generally opens from 10:00 GST; your exact boarding and check-in timing is confirmed upon booking.',
  },
  {
    q: 'Where is the meeting point at JBR?',
    a: 'We are located on the JBR beachfront in Dubai, beside Sheraton Jumeirah Beach Resort (near Bliss Lounge), looking across to Bluewaters Island. Your exact meeting pin and check-in instructions are shared with your booking confirmation.',
  },
  {
    q: 'What is included in the AED 500 Full Day Experience?',
    a: 'Your AED 500 reservation includes beach bed and umbrella access, Solari Beach Camp access, the sea safari coastal boat journey, open-air BBQ buffet dinner, soft drinks, tea and coffee, and live evening entertainment (drummers, dancers and fire show).',
  },
  {
    q: 'What is excluded from the package price?',
    a: 'Alcoholic beverages are not included and may be purchased separately on-site by guests aged 21 and over. Hotel pick-up and drop-off are also not included unless arranged separately with our team.',
  },
  {
    q: 'How do booking and payment work?',
    a: 'Select your preferred date and check-in slot, enter your guest details, and complete secure online payment in AED. Your reservation reference and confirmation email are issued only once payment is verified.',
  },
  {
    q: 'What is the cancellation and date-change policy?',
    a: 'Cancellations made at least 24 hours before your scheduled start time (Dubai time, GST) qualify for a full refund. Cancellations under 24 hours, no-shows and late arrivals after departure are non-refundable. One complimentary date change is permitted when requested at least 24 hours in advance, subject to availability.',
  },
  {
    q: 'What happens in case of rough sea conditions or bad weather?',
    a: 'If Solari cancels or cannot operate the boat journey due to unsafe weather, rough sea conditions or official maritime restrictions, you may choose between a full refund or complimentary rescheduling to another date.',
  },
  {
    q: 'Are children welcome and are there age restrictions?',
    a: 'Families are welcome at Solari Sea Safari. Please share the ages of any children or mobility requirements in the special requests field when booking so our beachfront team can confirm suitability. Alcoholic beverages on-site are strictly restricted to guests aged 21+.',
  },
  {
    q: 'Can you accommodate dietary preferences?',
    a: 'Yes. Please note any vegetarian, allergy or dietary requirements during checkout so our kitchen team can prepare accordingly and advise on the evening buffet menu.',
  },
] as const;
