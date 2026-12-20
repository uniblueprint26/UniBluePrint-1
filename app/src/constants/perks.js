// What coaches, partners and Priority ticket holders get from UniBlueprint.
// status:
//   'live'  built into the app now
//   'soon'  planned, shown so people know it is coming
//   'ask'   UBP arranges it on request, nothing is automatic
// Only 'live' perks are things the app does by itself. Nothing here promises
// money. Anything that costs UBP something is 'ask', so a person on the team
// agrees it first.

export const COACH_PERKS = [
  { key: 'verified', title: 'Verified Coach badge', body: 'A badge on your profile so members know you are checked.', status: 'live' },
  { key: 'tools', title: 'Your own coaching toolkit', body: 'Packages, an exercise library, programmes and check-ins, all in the app and free to use.', status: 'live' },
  { key: 'starter', title: 'Starter pack from UBP', body: 'Ready made exercises and check-in questions to add in one tap, so you are never starting from a blank page.', status: 'live' },
  { key: 'booking', title: 'A real booking calendar', body: 'Set your hours once. Members pick a free slot and you confirm with a call link.', status: 'live' },
  { key: 'intro', title: 'Intro call offer', body: 'Turn on a short paid intro call so new members can try you first.', status: 'live' },
  { key: 'reminders', title: 'Reminders that do the chasing', body: 'Members get a nudge for check-ins and sessions, so you do not have to.', status: 'live' },
  { key: 'wins', title: 'Client wins card', body: 'Share a member milestone, with their say so, as a card on Home.', status: 'soon' },
  { key: 'spotlight', title: 'Coach of the Week', body: 'A feature in the Weekly Blueprint. Ask the team and we will line it up.', status: 'ask' },
  { key: 'featured', title: 'Featured on Elevation', body: 'A spot at the top of the Elevation page for a week.', status: 'ask' },
  { key: 'guest', title: 'Guest list at Priority nights', body: 'Ask us about a place on the guest list for upcoming events.', status: 'ask' },
]

export const PARTNER_PERKS = [
  { key: 'verified', title: 'Verified Partner badge', body: 'A badge on your listing so members trust it.', status: 'live' },
  { key: 'codes', title: 'Your own offer codes', body: 'Make a code in seconds: a percent off, an amount off, or something free.', status: 'live' },
  { key: 'qr', title: 'Member QR passes', body: 'Members show a pass with their name and photo. You scan it. It works once.', status: 'live' },
  { key: 'stats', title: 'See what works', body: 'How many members opened an offer and how many used it.', status: 'live' },
  { key: 'counter', title: 'Counter card', body: 'A card with your QR to put by the till, so members can find your offers.', status: 'soon' },
  { key: 'spotlight', title: 'Partner spotlight', body: 'A feature in the Weekly Blueprint. Ask the team and we will line it up.', status: 'ask' },
  { key: 'featured', title: 'Featured deal', body: 'A place in Featured deals on the Lifestyle page for a week.', status: 'ask' },
  { key: 'adboard', title: 'Pinned on the Ad Board', body: 'Your listing pinned for a week at the top of its basket.', status: 'ask' },
  { key: 'freshers', title: 'Freshers week shout out', body: 'A mention to new students on Campus Connect.', status: 'ask' },
  { key: 'guest', title: 'Guest list at Priority nights', body: 'Ask us about a place on the guest list for upcoming events.', status: 'ask' },
]

export const PRIORITY_PERKS = [
  { key: 'qr', title: 'Your ticket lives in the app', body: 'The QR code is drawn on your phone, so it opens even with no signal.', status: 'live' },
  { key: 'remind', title: 'A reminder before doors', body: 'We nudge you a couple of hours before doors open.', status: 'live' },
  { key: 'calendar', title: 'Add it to your calendar', body: 'One tap and the night is in your diary.', status: 'live' },
  { key: 'early', title: 'Early access for Pro', body: 'Pro members get first go at tickets before general sale.', status: 'soon' },
  { key: 'stamps', title: 'Priority stamps', body: 'Collect a stamp for every night you come to. Stamps unlock extras.', status: 'soon' },
  { key: 'partners', title: 'Partner perks on the night', body: 'Show your ticket at partner venues nearby for member offers.', status: 'soon' },
  { key: 'friend', title: 'Bring a friend', body: 'Share a link so a friend can grab a ticket beside yours.', status: 'soon' },
]

export const PERK_STATUS_LABEL = { live: 'Included', soon: 'Coming soon', ask: 'Ask us' }
