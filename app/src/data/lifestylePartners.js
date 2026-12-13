// ─── Lifestyle Partner Data ───────────────────────────────────────────────────
// Single source of truth for the Lifestyle Blueprint partner roster — shared by
// LifestyleScreen (the list/grid UI), PartnerMap (the interactive Ireland map),
// and FounderPortalScreen (internal roster views). Pulled into its own module
// so those files can import the data without importing each other.
//
// status: 'live' | 'shell'
// 'live'  → full card with expand/pricing, shown on the map as a gold pin
// 'shell' → confirmed partner, "coming soon" grid card, shown on the map as a
//           grey sketch pin when it has a county on file
//
// GDPR fix (task #94, same pattern as ElevationScreen.jsx's COACHES array /
// coach_contact_details): this file used to hardcode every partner's real
// email, phone, and Instagram/TikTok handle directly in `contact` objects
// below, shipped straight into the JS bundle on every build. That data now
// lives in the backend-only lifestyle_partner_contact_details table (see
// supabase/migrations/20261012181500_lifestyle_partner_contact_details.sql),
// reachable only via the get_lifestyle_partner_contact() RPC — not read
// from here any more. `hasContact: true` below is just a non-sensitive
// flag ("this partner has something on file worth fetching") so the UI can
// decide whether to show a "Get in touch" section at all without needing
// the real values; PartnerCards.jsx's PartnerDetailSheet/PartnerExpandCard
// fetch the actual contact info with hooks/usePartnerContact.js, keyed by
// each partner's `id` here (== that table's partner_slug).

import { registerRosterTarget, registerRosterDerived } from '../lib/rosterStore'
import { replaceInPlace } from '../lib/rosterMerge'

// Cosmetic-only display transform for a "coming soon" partner's name — every
// non-space character becomes '?', so "Whip Wizardz" reads "???? ???????":
// same word/letter shape, nothing of the real name legible. Purely a display
// mask; the real `brand` string is still what's stored and matched against
// everywhere else (map search, admin views) — nothing is renamed or altered.
export function maskComingSoonName(brand) {
  return brand.replace(/\S/g, '?')
}

export const PARTNERS = [
  // ── Live: Health & Fitness ──────────────────────────────────────────────
  {
    id: 'mpfitness',
    brand: 'MPFitness',
    initials: 'MP',
    initBg: '#15803D',
    filterKey: 'fitness',
    county: 'Kildare',
    category: 'Personal Training',
    tagline: 'MPFitness. More Than Fitness.',
    deal: 'Full Client Package from €150/month',
    status: 'live',
    verified: true,
    credentials: 'Certified Personal Trainer · Advanced Nutrition Coach · International Men\'s Physique Athlete',
    description: 'MPFitness coaching packages built around your goals, lifestyle, and schedule. Milan Piroska brings a competition athlete\'s mindset to every client, combining personalised training with advanced nutrition coaching. Now taking on prep clients.',
    pricelist: [
      { label: 'Full Client Package',             price: '€150/month · €40/week' },
      { label: 'Nutrition Client Package',         price: '€100/month · €30/week' },
      { label: 'In-Person PT + Assessment',        price: '€50/session' },
      { label: 'Online Consultation Call',         price: '€30/call' },
      { label: 'Deposit (all bookings)',           price: '€20 required' },
    ],
    howToStart: 'Fill out the free client consultation form in bio, then DM "READY" on Instagram or WhatsApp.',
    hasContact: true,
  },
  {
    id: 'energie',
    brand: 'Energie Fitness',
    logo: require('../../assets/partners/energie/logo.jpg'),
    initials: 'EF',
    initBg: '#0369A1',
    filterKey: 'fitness',
    county: 'Dublin',
    category: 'Gym Membership',
    tagline: 'Full gym access at a student rate.',
    deal: 'From €37.99/month',
    status: 'live',
    verified: true,
    description: 'Join Energie Fitness with an exclusive student membership at €37.99/month, compared to the standard rate of €39.99 to €44.99/month. Joining fee is €15 (normally €30). Must be set up in person at the gym.',
    pricelist: [
      { label: 'Student Monthly',    price: '€37.99/month' },
      { label: 'Student Joining Fee', price: '€15' },
      { label: 'Standard Monthly',   price: '€39.99 to €44.99' },
      { label: 'Standard Joining Fee', price: '€30' },
    ],
    howToStart: 'Set up in-person at your nearest Energie Fitness location. Open Mon to Fri 6am to 10pm, Sat to Sun 9am to 5pm.',
  },
  {
    id: 'jmc',
    brand: 'JMC Fitness',
    logo: require('../../assets/partners/jmc/logo.jpg'),
    initials: 'JMC',
    initBg: '#166534',
    filterKey: 'fitness',
    county: 'Dublin',
    category: 'Sports Coaching',
    tagline: 'Elite sports coaching, fully personalised.',
    deal: 'From €50/hr',
    status: 'live',
    verified: true,
    description: 'JMC Fitness delivers elite sports coaching with fully personalised programmes: online coaching, in-person training on North Dublin 4G Astro, dietary guidance, specialist football coaching, and connections to professional agents.',
    pricelist: [
      { label: 'In-Person Session (1hr)', price: '€50' },
      { label: '12-Week Online Plan',     price: '€300' },
      { label: 'Analytics Breakdown',     price: '€100' },
    ],
    howToStart: 'Book via the Elevation Blueprint section of the app.',
  },

  // ── Live: Photography & Services ────────────────────────────────────────
  {
    id: 'nyz3ditz',
    brand: 'Nyz3ditz',
    initials: 'N3',
    initBg: '#C2410C',
    filterKey: 'services',
    county: 'Dublin',
    category: 'Photography & Video',
    tagline: 'Creative mentorship for building your portfolio.',
    deal: 'From €55/month',
    status: 'live',
    verified: true,
    description: 'Nathan Yanzo (@Nyz3ditz) is a professional photographer and videographer offering mentorship and 1-1 shoot sessions for young people building their creative skills. Monthly subscription includes Zoom calls and editing guidance.',
    pricelist: [
      { label: 'Monthly Subscription', price: '€55/month' },
      { label: '1-1 Shoot Session',    price: '€90' },
    ],
    howToStart: 'WhatsApp or DM on Instagram to book, see Get in Touch below.',
    hasContact: true,
  },
  {
    id: 'whipwizardz',
    brand: 'Whip Wizardz',
    logo: require('../../assets/partners/whipwizardz/logo.png'),
    initials: 'WW',
    initBg: '#1E3A5F',
    filterKey: 'services',
    county: 'Louth',
    category: 'Automotive',
    tagline: 'Everything automotive in one place, Jonesborough.',
    deal: 'Student-friendly pricing',
    status: 'live',
    verified: true,
    description: 'Appointment-based automotive specialists based in Jonesborough, near Dundalk. Whip Wizardz covers vehicle sales, sourcing, inspections, repairs, bodywork, detailing, import services, and consignment.',
    services: ['Vehicle Sales & Sourcing', 'Inspections', 'Repairs & Bodywork', 'Detailing', 'Import & Consignment'],
    howToStart: 'Book via WhatsApp, phone, or social media for your appointment.',
  },

  // ── Live: Beauty ────────────────────────────────────────────────────────
  {
    id: 'nailnurse',
    brand: 'The Nail Nurse',
    logo: null,    // upload via partner-logos bucket when available
    initials: 'NN',
    initBg: '#BE185D',
    filterKey: 'beauty',
    county: 'Galway',
    category: 'Nail Tech · Galway',
    tagline: 'Full nail treatments at student prices.',
    deal: 'Student Discount',
    status: 'live',
    verified: true,
    description: 'Professional nail technician based in Galway (@theenailnurse__). Full range of nail treatments at student-friendly prices. Student discount available with valid student ID.',
    pricelist: [
      { label: 'Acrylic Full Set',         price: '€25 to €35' },
      { label: 'Infill / Rebalance',       price: '€20 to €30' },
      { label: 'Gel Polish (hands)',        price: '€20 to €25' },
      { label: 'Gel Polish (toes)',         price: '€20 to €21' },
      { label: 'Gel Polish removal',        price: '€6 to €8' },
      { label: 'Basic Manicure',           price: '€15' },
      { label: 'Luxury Manicure',          price: '€20 to €21' },
      { label: 'Nail Art (per nail)',       price: '€3.50+' },
      { label: 'Nail Art (full set add-on)', price: '€10+' },
    ],
    howToStart: 'Show your valid student ID when booking. DM on Instagram, see Get in Touch below.',
    hasContact: true,
  },

  // ── Live: Services ───────────────────────────────────────────────────────
  {
    id: 'leva',
    brand: 'LEVA Impact',
    logo: null,    // upload via partner-logos bucket when available
    initials: 'LI',
    initBg: '#0369A1',
    filterKey: 'services',
    county: 'Mayo',
    category: 'Digital Marketing & Design',
    tagline: 'Social media, content, and design for small businesses.',
    deal: 'One week free social media trial',
    status: 'live',
    verified: true,
    description: 'LEVA Impact is a freelance digital marketing and design service run by Alex, helping small businesses build their social media presence, from content creation and UGC coordination to AI-generated video, graphic design, and paid ad campaigns. Based in Co. Mayo, available to work remotely nationwide.',
    services: ['Social Media Management', 'UGC Coordination', 'AI-Generated Video', 'Graphic Design', 'Paid Social Advertising', 'Small Website Builds'],
    howToStart: 'Get in touch by email or phone to enquire about the one week free social media trial (content and post scheduling).',
    hasContact: true,
    website: 'https://alexleva.myportfolio.com/home-page',
    crossLink: { label: "Also a UniBlueprint Uni Coach, see Alex's Digital Marketing profile", coachId: 10 },
  },
  {
    id: 'henrysisters',
    brand: 'Henry Sisters Co',
    logo: null,
    initials: 'HS',
    initBg: '#92400E',
    filterKey: 'services',
    county: 'Mayo',
    category: 'Creative Content Creation',
    tagline: 'Photography, videography, and social media content. County Mayo.',
    deal: '10% off your first content creation booking',
    status: 'live',
    verified: true,
    description: 'Henry Sisters Co is a creative content studio based in County Mayo, specialising in photography, videography, social media content, Instagram Reels, event coverage, UGC, drone footage, and promotional content. Whether you need content for your brand, business, or event, they bring a creative eye and a professional finish.',
    services: ['Photography', 'Videography', 'Social Media Content', 'Instagram Reels', 'Event Content', 'UGC Content', 'Drone Footage', 'Promotional Content'],
    howToStart: 'Enquire via Instagram DM or email, see Get in Touch below. Pricing on request.',
    hasContact: true,
  },
  {
    id: 'camila',
    brand: 'Camila Aruk',
    initials: 'CA',
    initBg: '#B91C1C',
    filterKey: 'fitness',
    county: 'Dublin',
    category: 'Personal Training · Muay Thai · Yoga',
    tagline: 'Fitness, Muay Thai, and yoga, built around real routines.',
    deal: 'PT from €60/session',
    status: 'live',
    verified: true,
    credentials: 'Certified Personal Trainer · Sport Nutritionist Coach · Muay Thai · Yoga · Functional Training',
    description: 'With over 10 years of experience in fitness, martial arts, and lifestyle coaching, Camila helps people transform their bodies, mindset, and daily habits through personalised training, nutrition guidance, and realistic routines. Covers physique development, weight loss, muscle building, self-defence, confidence, and pre-contest prep. Based in Dublin 8, online and in person.',
    services: ['Physical Development', 'Muscle Gain', 'Fat Loss', 'Nutrition Coaching', 'Muay Thai Fitness', 'Yoga', 'Functional Training', 'Rehabilitation', 'Pre & Post Birth', 'Body Scan'],
    pricelist: [
      { label: 'PT, 1x/week',        price: '€220/month' },
      { label: 'PT, 2x/week',        price: '€370/month' },
      { label: 'PT, Pay as you go',  price: '€60/session' },
      { label: 'Body Scan',           price: '€70/session' },
      { label: 'Food Plan + e-book',  price: '€120' },
      { label: 'Online Coach',        price: '€320/month' },
    ],
    pricingNote: 'Online coaching includes a PARQ video call, WhatsApp support, food plan, workout plan, and supplement suggestions.',
    howToStart: 'DM on Instagram or email, see Get in Touch below.',
    hasContact: true,
    crossLink: { label: "Also a UniBlueprint Uni Coach, see Camila's Elevation Blueprint profile", coachId: 17 },
  },
  {
    id: 'saiemsent',
    brand: 'Saiemsent',
    logo: require('../../assets/partners/saiemsent/logo.jpg'),
    hero: require('../../assets/partners/saiemsent/hero.jpg'),
    initials: 'SS',
    initBg: '#0369A1',
    filterKey: 'fashion',
    category: 'Clothing',
    tagline: 'Bold graphics, unique silhouettes, Irish streetwear.',
    status: 'live',
    verified: true,
    description: 'Independent Irish clothing brand inspired by streetwear, graphic culture, and subcultures, bold graphics, unique silhouettes, and experimental details. Building a new visual identity for Irish fashion rooted in creativity, individuality, and self-expression.',
    pricelist: [
      { label: 'clrfulshirt',              price: '€20.20' },
      { label: 'cursemark (longsleeve)',   price: '€50.00' },
      { label: 'furhoodiewash',            price: '€95.00' },
      { label: 'gaze (thermal)',           price: '€40.02' },
      { label: 'irish.soldier.jersey',     price: '€55.00' },
      { label: 'saiemhenlycrop',           price: '€25.20' },
      { label: 'snipertee',                price: '€20.92' },
      { label: 'teethtee',                 price: '€20.20' },
      { label: 'triplestee',               price: '€30.20' },
      { label: 'jpns.saiemsent',           price: '€20.00', soldOut: true },
      { label: 'leopardneck',              price: '€70.00', soldOut: true },
      { label: 'panoptes.tank',            price: '€50.00', soldOut: true },
      { label: 'pupil.longsleeve',         price: '€60.00', soldOut: true },
      { label: 'ryukpolo',                 price: '€50.00', soldOut: true },
    ],
    howToStart: 'DM @saiemsent on Instagram or visit saiemsent.ie.',
    hasContact: true,
    website: 'https://saiemsent.ie',
  },
  {
    id: 'elect',
    brand: 'Elect',
    logo: require('../../assets/partners/elect/logo.png'),
    hero: require('../../assets/partners/elect/hero.jpg'),
    gallery: [
      require('../../assets/partners/elect/gallery-1.jpg'),
      require('../../assets/partners/elect/gallery-2.jpg'),
      require('../../assets/partners/elect/gallery-3.jpg'),
    ],
    initials: 'EL',
    initBg: '#111827',
    filterKey: 'fashion',
    county: 'Dublin',
    category: 'Clothing Brand',
    tagline: 'Christian streetwear, built around faith and purpose.',
    deal: '10% off with code ELECTXUNIBLUEPRINT',
    status: 'live',
    verified: true,
    description: 'Irish Christian streetwear brand built around faith, purpose, and individuality, modern, high-quality clothing inspired by Scripture and Christian values. Every piece has a meaning behind it, drawing on themes of identity, strength, purpose, and walking with God.',
    howToStart: 'DM on Instagram or email, see Get in Touch below.',
    hasContact: true,
  },
  {
    id: 'eabakeditt',
    brand: 'Eabakeditt',
    initials: 'EB',
    initBg: '#B45309',
    filterKey: 'food',
    county: 'Dublin',
    category: 'Home Baking · Dublin 15',
    tagline: 'Beautifully made treats for every occasion, Mulhuddart.',
    deal: '€5 off every item (cookie pouches to €1.50)',
    status: 'live',
    verified: true,
    description: 'Home baking business in Mulhuddart, Dublin 15, creating delicious, beautifully made treats for every occasion, from sweet treats to custom bakes, made with love and care. Every item on the menu is customisable; price may change with customisation. DM for cake enquiries not on the price list.',
    pricelist: [
      { label: 'Loaded Brownie Box',   price: '€20' },
      { label: 'Brownie Box',          price: '€15' },
      { label: 'Brookies',             price: '€15' },
      { label: 'Blondies',             price: '€15' },
      { label: '10 Cookie Box (any)',  price: '€15' },
      { label: 'Cake Tray',            price: '€4' },
      { label: '6 Cupcakes',           price: '€14' },
      { label: '12 Cupcakes',          price: '€24' },
      { label: 'Cookie Pouch',         price: '€2' },
    ],
    pricingNote: 'Flavours and add-ons (toppers, customised toppers) priced separately, ask for the full list.',
    howToStart: 'DM on Instagram or TikTok, see Get in Touch below.',
    hasContact: true,
  },
  {
    id: 'jordanskitchen',
    brand: "Jordan's Kitchen",
    logo: require('../../assets/partners/jordanskitchen/logo.png'),
    initials: 'JK',
    initBg: '#B45309',
    filterKey: 'food',
    category: 'Food & Drink',
    tagline: 'Protein overnight oats, fresh, filling, and delivered to your door.',
    deal: '5 tubs for €31 (UniBlueprint-exclusive)',
    status: 'live',
    verified: true,
    description: 'Protein overnight oats that make eating clean easy. Fresh, filling & delivered to your door, perfect for getting back into routine. Low-cal flavours: Biscoff, Kinder, White Chocolate, Fudge, Berry, Smores. Standard flavours: Biscoff, Kinder, White Chocolate, Fudge, Berry, XL bulk chocolate oreo.',
    pricelist: [
      { label: '5 Large Tubs (UniBlueprint price)', price: '€31' },
    ],
    howToStart: 'DM on Instagram to order, see Get in Touch below.',
    hasContact: true,
  },
  {
    id: 'ilashedbydiya',
    brand: 'ilashedbydiya',
    initials: 'ID',
    initBg: '#9333EA',
    filterKey: 'beauty',
    county: 'Louth',
    category: 'Lash Tech · Dundalk',
    tagline: 'Classic, hybrid, and volume lash extensions.',
    deal: '10% off first appointment',
    status: 'live',
    verified: true,
    description: 'Qualified beginner lash technician in Dundalk, Co. Louth, specialising in classic, hybrid, and volume lash extensions, as well as lash lifts.',
    pricelist: [
      { label: 'Classics',   price: '€25' },
      { label: 'Volumes',    price: '€25' },
      { label: 'Hybrids',    price: '€25' },
      { label: 'Lash Lifts', price: '€25' },
      { label: 'Infills',    price: '€15' },
      { label: 'Removals',   price: '€10' },
    ],
    howToStart: 'DM on Instagram, TikTok, or Facebook, see Get in Touch below.',
    hasContact: true,
  },
  {
    id: 'roomy',
    brand: 'Roomy.ie',
    logo: require('../../assets/partners/roomy/logo.png'),
    initials: 'RM',
    initBg: '#0891B2',
    filterKey: 'services',
    category: 'Housing Platform',
    tagline: 'Safe. Simple. Connected.',
    deal: 'Free listings + €5 Priority Request',
    status: 'live',
    verified: true,
    description: 'Modern housing platform built to make finding a room or home in Ireland simpler, safer, and more transparent, connecting room seekers with landlords and property listers nationwide. Built for students, young professionals, newcomers, and landlords alike.',
    services: ['Property & Room Listings', 'Room Seeker Posts', 'Accommodation Search', 'Priority Requests', 'Flatmate Groups', 'Landlord Onboarding', 'Safety & Scam Awareness Resources'],
    pricelist: [
      { label: 'Property Listings', price: 'Free' },
      { label: 'Priority Request',  price: '€5' },
    ],
    howToStart: 'Visit roomy.ie or DM @Roomy.ie on Instagram.',
    hasContact: true,
    website: 'https://roomy.ie',
  },
  {
    id: 'royaltyproductions',
    brand: 'Royalty Productions',
    initials: 'RP',
    initBg: '#78350F',
    filterKey: 'services',
    county: 'Dublin',
    category: 'Photography · Dublin',
    tagline: 'Capturing people, experiences, and important moments.',
    deal: '10% off for verified UniBlueprint users',
    status: 'live',
    verified: true,
    description: 'Dublin-based photography service focused on capturing people, experiences, and important moments in a natural, creative, and professional way, events, graduations, portraits, personal branding, and creative shoots.',
    services: ['Event Photography', 'Graduation Photography', 'Portrait & Lifestyle Photography', 'Professional Headshots', 'Personal Branding & Content', 'Birthday & Celebration Photography', 'Creative Shoots', 'Social Media Content'],
    pricelist: [
      { label: 'Portrait Mini (30 min)',            price: '€70' },
      { label: 'Portrait Standard (1hr)',           price: '€100' },
      { label: 'Graduation (45 min)',                price: '€90' },
      { label: 'Event Essential (1.5hr)',            price: '€150' },
      { label: 'Event Standard (2.5hr)',             price: '€220' },
      { label: 'Extended Event Coverage (3hr+)',     price: 'From €300' },
      { label: 'Personal Branding / Content (1hr)',  price: '€120' },
    ],
    pricingNote: 'Larger events, commercial work, or custom requirements priced on enquiry.',
    howToStart: 'DM on Instagram, email, or phone, see Get in Touch below.',
    hasContact: true,
  },
  {
    id: 'veeslash',
    brand: 'Vees Lash Studio',
    initials: 'VL',
    initBg: '#DB2777',
    filterKey: 'beauty',
    county: 'Galway',
    category: 'Lash Tech · Galway',
    tagline: 'Classic to mega volume lash extensions, Renmore.',
    deal: 'From €40',
    status: 'live',
    verified: true,
    description: 'Lash technician based in Renmore, Galway, offering classic, hybrid, volume, and mega volume lash extensions.',
    pricelist: [
      { label: 'Classics',     price: '€40' },
      { label: 'Hybrids',      price: '€50' },
      { label: 'Volumes',      price: '€55' },
      { label: 'Mega Volumes', price: '€60' },
      { label: 'Deposit',      price: '€15.70' },
    ],
    pricingNote: 'Last-minute cancellation fee: €10.',
    howToStart: 'Email or call to book, see Get in Touch below.',
    hasContact: true,
  },
  {
    id: 'cutbyire',
    brand: 'CutbyIre',
    initials: 'CI',
    initBg: '#374151',
    filterKey: 'beauty',
    county: 'Sligo',
    category: 'Barber · Sligo',
    tagline: 'Standard cuts, lineups, and home service.',
    deal: 'From €15',
    status: 'live',
    verified: true,
    description: 'Barber based in Sligo offering standard cuts, lineups, scissor cuts, and kids cuts, plus a home service depending on distance.',
    pricelist: [
      { label: 'Standard Haircut + Beard',     price: '€25 · 30 min' },
      { label: 'Kids Haircut (under 10)',      price: '€17 · 30 min' },
      { label: 'Lineup / Scissor Cut + Beard', price: '€20 · 30 min' },
      { label: 'Standard Haircut',             price: '€20 · 30 min' },
      { label: 'Lineup (no fade)',             price: '€15 · 20 min' },
      { label: 'Scissor Cut (no fade)',        price: '€15 · 30 min' },
      { label: 'Home Service',                 price: 'From €35 · 40 min' },
    ],
    howToStart: 'DM on Instagram to book, see Get in Touch below.',
    hasContact: true,
  },
  {
    id: 'poiemadexigns',
    brand: 'Poiema Dexigns',
    initials: 'PD',
    initBg: '#1D4ED8',
    filterKey: 'services',
    county: 'Dublin',
    category: 'Web Design & Branding',
    tagline: 'Modern websites and cohesive visual branding.',
    status: 'live',
    verified: true,
    description: 'Creative web design and branding studio helping businesses, organisations, and entrepreneurs build strong, professional digital identities. Worked with small businesses, community organisations, churches, and entrepreneurs on everything from website design and redesigns to logos and complete brand identities.',
    services: ['Website Design & Development', 'Website Redesigns', 'E-commerce Design', 'UI/UX Design', 'Logo Design', 'Brand Identity & Visual Branding', 'Brand Style Guides', 'Website Maintenance'],
    pricingNote: 'Pricing upon enquiry, each project is quoted based on scope, requirements, and needs.',
    howToStart: 'Book a call at calendly.com/oedesignns or DM @poiema_dexigns on Instagram.',
    hasContact: true,
    website: 'https://www.olaoluwaesho.com/',
  },
  {
    id: 'kelan',
    brand: 'Made By Kelan',
    initials: 'MK',
    initBg: '#1E3A5F',
    filterKey: 'services',
    county: 'Mayo',
    category: 'Photography & Video · Co. Mayo',
    tagline: 'Events, filming, and promotional content, Co. Mayo.',
    status: 'live',
    verified: true,
    description: 'Long-time photography and videography enthusiast with experience in events, filming, and promotional content creation, including work with Machenry and the Dogroses folk band, and promotional content for Cadell Bar in Galway City.',
    pricingNote: 'Pricing upon enquiry.',
    howToStart: 'DM on Instagram, see Get in Touch below.',
    hasContact: true,
  },
  {
    id: 'claras',
    brand: "Clara's Beauty Room",
    initials: 'CB',
    initBg: '#EC4899',
    filterKey: 'beauty',
    county: 'Mayo',
    category: 'Nail Tech · Mayo',
    tagline: 'Gel extensions, overlay, BIAB, and shellac.',
    deal: 'Gel extensions from €40',
    status: 'live',
    verified: true,
    description: 'Nail technician based in Mayo offering gel extensions, gel overlay, BIAB, and shellac.',
    pricelist: [
      { label: 'Gel Extensions', price: '€40' },
      { label: 'Gel Overlay',    price: '€35' },
      { label: 'BIAB',           price: '€30' },
      { label: 'Shellac',        price: '€25' },
    ],
    howToStart: 'DM on Instagram to book, see Get in Touch below.',
    hasContact: true,
  },
  {
    id: 'lashessteph',
    brand: 'Lashes By Steph',
    initials: 'LS',
    initBg: '#7C3AED',
    filterKey: 'beauty',
    county: 'Kildare',
    category: 'Lash Tech · Kildare',
    tagline: 'Classic to mega volume lash sets.',
    deal: 'Classics from €35',
    status: 'paused', // hidden for now (founder, 27 Nov 2026). Set back to 'live' to show again.
    verified: true,
    description: 'Lash technician based in Kildare offering classic, hybrid, Russian, and mega volume lash sets.',
    pricelist: [
      { label: 'Classics',     price: '€35' },
      { label: 'Hybrids',      price: '€45' },
      { label: 'Russians',     price: '€50' },
      { label: 'Mega Volumes', price: '€60' },
    ],
    howToStart: 'DM on Instagram to book, see Get in Touch below.',
    hasContact: true,
  },

  // ── Live: Photography, Printing & Creative ──────────────────────────────
  {
    id: 'coded69studios',
    brand: 'Coded69 Studios',
    initials: 'C6',
    initBg: '#312E81',
    filterKey: 'services',
    county: 'Dublin',
    category: 'Photography, Printing & Studio Rental · Tallaght',
    tagline: 'Professional photography, digital printing, and creative space rental.',
    deal: '10% discount for UniBlueprint members',
    status: 'live',
    verified: true,
    description: 'Coded69 Studios provides a wide range of professional photography and digital printing services, alongside creative space rental. As a photography company, their mission is to serve people, businesses, and communities with images of the highest calibre, constantly challenging themselves, never becoming stagnant, and building a strong connection with clients to truly understand their vision and goals. Based at Unit 2G, Block 2, Killinarden Enterprise Park, Whitestown Way, Tallaght, Dublin, D24 DD74.',
    pricingNote: 'Pricing and full services list available on the studio website.',
    hours: 'Mon to Fri 10am to 7pm · Sat 11am to 6pm · Closed Sundays',
    howToStart: 'Book through the main website, or contact by phone or email.',
    hasContact: true,
    website: 'https://www.coded69studios.com',
  },

  // ── Live: Fashion ────────────────────────────────────────────────────────
  {
    id: 'zvisionapparel',
    brand: 'Z Vision Apparel',
    hero: require('../../assets/partners/zvision/hero.jpg'),
    gallery: [
      require('../../assets/partners/zvision/gallery-1.jpg'),
      require('../../assets/partners/zvision/gallery-2.jpg'),
      require('../../assets/partners/zvision/gallery-3.jpg'),
      require('../../assets/partners/zvision/gallery-4.jpg'),
    ],
    initials: 'ZV',
    initBg: '#065F46',
    filterKey: 'fashion',
    county: 'Mayo',
    category: 'Custom Embroidery & Clothing · Co. Mayo',
    tagline: 'Personalised embroidered clothing, Co. Mayo.',
    status: 'live',
    verified: true,
    description: 'Personalised clothing business based in Co. Mayo, focused mainly on embroidery. Has worked with a number of businesses around Mayo, including McHughs, Angels Garage, and Apache Pizza, along with many other small businesses. Bring a logo or design and have it embroidered onto a shirt or hoodie.',
    howToStart: 'DM on Instagram or email, see Get in Touch below.',
    hasContact: true,
  },

  // ── Live: Fashion & Sports Photography ──────────────────────────────────
  {
    id: 'pouvoirs',
    brand: 'Pouvoirs Gallery',
    // Same source image used as BOTH the brand logo and the main hero, per
    // Desmond's explicit instruction — not a placeholder, a deliberate choice.
    logo: require('../../assets/partners/pouvoirs/logo-hero.jpg'),
    hero: require('../../assets/partners/pouvoirs/logo-hero.jpg'),
    gallery: [
      require('../../assets/partners/pouvoirs/gallery-1.jpg'),
      require('../../assets/partners/pouvoirs/gallery-2.jpg'),
      require('../../assets/partners/pouvoirs/gallery-3.jpg'),
      require('../../assets/partners/pouvoirs/gallery-4.jpg'),
      require('../../assets/partners/pouvoirs/gallery-5.jpg'),
      require('../../assets/partners/pouvoirs/gallery-6.jpg'),
    ],
    initials: 'PG',
    initBg: '#4B5563',
    filterKey: 'fashion',
    county: 'Ireland',
    category: 'Fashion',
    tagline: 'Fashion gallery and pieces, nationwide.',
    // No deal confirmed yet — omitted rather than shown as a "TODO" placeholder
    // to the user; same treatment as Z Vision Apparel, which genuinely has no
    // deal by design. Add a real `deal` string here once one is confirmed.
    status: 'live',
    verified: true,
    description: 'Fashion partner listing. Full description, pricing, and deal details to be confirmed with the partner before launch.',
    howToStart: 'Contact details to be confirmed with the partner before launch.',
  },

  // ── Live: Sept 2026 Partner Additions ───────────────────────────────────
  // No photos supplied yet for these two — logo/hero/gallery left unset
  // rather than invented; text-only cards until real assets/details land.
  {
    id: 'islandsips',
    brand: 'Island Sips',
    initials: 'IS',
    initBg: '#0891B2',
    filterKey: 'food',
    category: 'Food & Drink',
    status: 'live',
    verified: true,
  },
  {
    id: 'styledbybene',
    brand: 'StyledByBene',
    initials: 'SB',
    initBg: '#6D28D9',
    filterKey: 'services',
    category: 'Services · Creative Director',
    status: 'live',
    verified: true,
  },

  // ── Coming Soon: confirmed, locked until launch (no separate shell/TBC tiers) ──
  // county set where a real one is on file — this is also what the map reads.
  { id: 'mbcuts',       brand: 'Manni The Barber',        initials: 'MB', initBg: '#374151', filterKey: 'beauty',   county: 'Louth',  category: 'Barber · Dundalk', status: 'shell' },
  { id: 'mmcutz',       brand: 'MM Cutz',                 initials: 'MC', initBg: '#374151', filterKey: 'beauty',   county: 'Dublin', category: 'Barber · Dublin',  status: 'shell' },
  { id: 'cutbyalind',   brand: 'Cut by Alind',             initials: 'CA', initBg: '#374151', filterKey: 'beauty',   county: 'Mayo',   category: 'Barber · Mayo',    status: 'shell' },
  { id: 'lucy',         brand: 'Hair by Lucy Staunton Kelly', initials: 'LS', initBg: '#B45309', filterKey: 'beauty', category: 'Hair', status: 'shell' },
  { id: 'angelic',      brand: 'Angelic Touch',           initials: 'AT', initBg: '#92400E', filterKey: 'beauty', counties: ['Sligo', 'Dublin'], category: 'Hair', status: 'shell' },
  { id: 'ocean1',       brand: 'Ocean1',                  initials: 'O1', initBg: '#0369A1', filterKey: 'fashion', category: 'Clothing', status: 'shell' },
  { id: 'archangel',    brand: 'Archangel',               initials: 'AA', initBg: '#111827', filterKey: 'fashion', county: 'Kildare', category: 'Clothing Brand', status: 'shell' },
  { id: 'fortesce',     brand: 'Fortesce',                initials: 'FT', initBg: '#1D4ED8', filterKey: 'fashion', category: 'Clothing', status: 'shell' },
  { id: 'streetclth',   brand: 'Street Clothing',         initials: 'SC', initBg: '#111827', filterKey: 'fashion', category: 'Clothing', status: 'shell' },
  { id: 'timing',       brand: 'Timing',                  initials: 'TM', initBg: '#374151', filterKey: 'fashion', category: 'Clothing', status: 'shell' },
  { id: 'lume',         brand: 'Lume',                    initials: 'LM', initBg: '#D97706', filterKey: 'food', category: 'Food & Drink', status: 'shell' },
  { id: 'tuckin',       brand: 'Tuck Inn',                initials: 'TI', initBg: '#92400E', filterKey: 'food', category: 'Food & Drink', status: 'shell' },
  { id: 'coffeespot',   brand: 'The Coffee Spot',         initials: 'CS', initBg: '#78350F', filterKey: 'food', category: 'Food & Drink', status: 'shell' },
  { id: 'joyoffoods',   brand: 'JoyofFoods',              initials: 'JF', initBg: '#B45309', filterKey: 'food', category: 'Food & Drink', status: 'shell' },
  { id: 'droghedafoodie', brand: 'The Drogheda Foodie',   initials: 'DF', initBg: '#92400E', filterKey: 'food', county: 'Louth', category: 'Food & Drink', status: 'shell' },
  { id: 'hardluck',     brand: 'Hardluck Club',           initials: 'HC', initBg: '#78350F', filterKey: 'food', county: 'Louth', category: 'Food & Drink', status: 'shell' },
  { id: 'purplebrunch', brand: 'Purple Brunch',           initials: 'PB', initBg: '#B45309', filterKey: 'food', county: 'Sligo', category: 'Food & Drink', status: 'shell' },
  { id: 'chloehouse',   brand: 'Chloe May House',         initials: 'CM', initBg: '#7C3AED', filterKey: 'beauty', category: 'Lash Tech', status: 'shell' },
  { id: 'lashlux',      brand: 'Lash Lux Dublin',         initials: 'LL', initBg: '#9333EA', filterKey: 'beauty', county: 'Dublin', category: 'Lash Tech', status: 'shell' },
  { id: 'dolledm',      brand: 'Dolled by M',             initials: 'DM', initBg: '#BE185D', filterKey: 'beauty', category: 'Nail Tech', status: 'shell' },
  { id: 'eveburac',     brand: 'Eve Burac',               initials: 'EB', initBg: '#DB2777', filterKey: 'beauty', category: 'Nail Tech', status: 'shell' },
  { id: 'erinburke',    brand: 'Erin Burke Makeup',       initials: 'EB', initBg: '#C2410C', filterKey: 'beauty', category: 'Makeup', status: 'shell' },
  { id: 'nicole',       brand: 'Nicole',                  initials: 'NI', initBg: '#9A3412', filterKey: 'beauty', category: 'Makeup', status: 'shell' },
  { id: 'wzorek',       brand: 'Wzorek',                  initials: 'WZ', initBg: '#7C2D12', filterKey: 'beauty', category: 'Makeup', status: 'shell' },
  { id: 'carolynes',    brand: 'Carolynes Beauty Studio', initials: 'CB', initBg: '#D97706', filterKey: 'beauty', county: 'Clare', category: 'Beauty Studio', status: 'shell' },
  { id: 'kasia',        brand: 'Makeup By Kasia',         initials: 'MK', initBg: '#D97706', filterKey: 'beauty', county: 'Galway', category: 'Makeup', status: 'shell' },
  { id: 'pkglam',       brand: 'The PK Glam',             initials: 'PK', initBg: '#D97706', filterKey: 'beauty', county: 'Kildare', category: 'Beauty', status: 'shell' },
]

// The team adds, changes and hides partners from the portal (tables
// roster_partners and roster_coaches). lib/roster.js fetches them and the roster
// store merges them into THIS array in place, so every file that imports PARTNERS
// sees them. The list above stays as the offline base. Screens that read PARTNERS
// while they render call useRoster() so they redraw when the roster arrives.
registerRosterTarget('partners', PARTNERS)

// ─── Shuffle helpers ──────────────────────────────────────────────────────────
// Real, per-load randomisation for "The Collection" — previously PARTNERS was
// always shown in the same fixed array order every time. Fisher-Yates, run
// once per module load (i.e. once per app session/cold start), not on every
// render, so the order stays stable while someone is actually browsing but is
// genuinely different the next time the app opens.
function shuffle(array) {
  const copy = [...array]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

// Every county still without a named partner above gets one anonymous
// "coming soon" pin on the map — one per county, in this fixed order, so the
// map reads as full without pretending to know who's actually going there.
// Cork is deliberately excluded: Dylan Power already has county: 'Cork'
// above, so it isn't one of the counties "still without a named partner."
// Pouvoirs Gallery is a live partner without a specific county on file
// (nationwide), so it renders no pin of its own — same treatment as
// Saiemsent and Roomy.ie above.
export const MYSTERY_MAP_COUNTIES = [
  'Limerick', 'Waterford', 'Tipperary', 'Kerry', 'Wexford', 'Kilkenny',
  'Meath', 'Wicklow', 'Carlow', 'Laois', 'Offaly', 'Westmeath', 'Longford',
  'Roscommon', 'Leitrim', 'Cavan', 'Monaghan', 'Donegal',
]

// Live partners only, shuffled once per app session — this is what "The
// Collection" grid (LifestyleScreen) reads instead of PARTNERS directly, so
// the mix of deals/showcases genuinely differs load to load rather than
// always opening on the same handful of brands at the top of the array.
export const SHUFFLED_LIVE_PARTNERS = []
registerRosterDerived(() => {
  replaceInPlace(SHUFFLED_LIVE_PARTNERS, shuffle(PARTNERS.filter(p => p.status === 'live')))
})
