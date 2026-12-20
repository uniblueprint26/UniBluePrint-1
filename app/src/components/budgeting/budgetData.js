import { Target, GraduationCap, PiggyBank, Plane, Heart, ShoppingBag, Home as HomeIcon, Laptop, ShieldCheck } from 'lucide-react-native'

// Keyed per-user (not a flat device-wide key) — otherwise the next person
// to sign in on a shared phone would load, and silently overwrite, the
// previous account's income/expenses. Matches the pattern already used for
// GOALS_SEEDED_KEY_PREFIX below.
export const BUDGET_STORAGE_KEY_PREFIX = 'ub_budget_v1_'

// ─── Goal icons — chosen at creation in the Add Goal form, stored as a key
// string on the row and mapped back to a Lucide icon here for rendering.
export const GOAL_ICONS = {
  Target, ShieldCheck, PiggyBank, Plane, GraduationCap, Heart, ShoppingBag, Home: HomeIcon, Laptop,
}

export const GOAL_ICON_KEYS = Object.keys(GOAL_ICONS)

// ─── Income categories per account-wide user type ────────────────────────────
// Sourced from useUserType() (Student / Apprentice / Gap Year / Worker —
// see constants/userTypes.js), set at signup and changeable any time in
// Settings > Account Type. Template rows use ids 1-9 so a type switch can
// swap just these out while leaving anything the person added themselves
// (via "Add Income Source", ids 100+) alone. Amounts always start blank —
// switching type changes what the categories *mean*, so carrying over a
// number entered against a different category would be misleading.
export const INCOME_TEMPLATES = {
  student: [
    { id: 1, label: 'Part-time work' },
    { id: 2, label: 'SUSI Grant' },
    { id: 3, label: 'Family support' },
    { id: 4, label: 'Scholarship / Bursary' },
  ],
  apprentice: [
    { id: 1, label: 'Apprenticeship wage' },
    { id: 2, label: 'Family support' },
    { id: 3, label: 'Other income' },
  ],
  gap_year: [
    { id: 1, label: 'Savings' },
    { id: 2, label: 'Family support' },
    { id: 3, label: 'Casual / seasonal work' },
    { id: 4, label: 'Other income' },
  ],
  worker: [
    { id: 1, label: 'Full wage' },
    { id: 2, label: 'Other income' },
  ],
}

export function defaultIncomeForType(userType) {
  const template = INCOME_TEMPLATES[userType] || INCOME_TEMPLATES.student
  return template.map(row => ({ ...row, amount: '' }))
}

// ─── SUSI 2026/27 full-time undergraduate rates — source: susi.ie ────────────
// Thresholds shown are for households with fewer than 4 dependant children.
// Each band adds perDep per additional dependant above the base count.
export const SUSI_BANDS = [
  { band: 'Special',  threshold: 28600, nonadj: 7936, adj: 3230, perDep: 4950 },
  { band: 'Band 1',   threshold: 47010, nonadj: 4722, adj: 1774, perDep: 4950 },
  { band: 'Band 2',   threshold: 48270, nonadj: 3532, adj: 1343, perDep: 4785 },
  { band: 'Band 3',   threshold: 51040, nonadj: 2702, adj:  975, perDep: 4785 },
  { band: 'Band 4',   threshold: 58470, nonadj: 1866, adj:  612, perDep: 4785 },
]

export const SUSI_FEE_THRESHOLD = 120000  // Fee contribution only (no maintenance) up to €120,000

export const SUSI_FEE_PER_DEP   =   4785  // Additional dependant allowance for fee-only bands

export const SUSI_TERMS = [
  {
    term: 'Reckonable Income',
    plain: 'The total gross income of everyone in your household (parents, guardians, or your own income if you\'re classed as independent), assessed from the previous tax year. This is what SUSI uses to work out your eligibility.',
  },
  {
    term: 'Adjacent vs. Non-Adjacent',
    plain: 'Adjacent means you live within 30km of your college, so SUSI assumes you can commute and the grant is lower. Non-adjacent means you live 30km or more from college and need to rent nearby. The non-adjacent rate is significantly higher.',
  },
  {
    term: 'Special Rate',
    plain: 'The highest level of SUSI maintenance support. Available to households with reckonable income below the special rate threshold. Designed to support students from the lowest-income backgrounds.',
  },
  {
    term: 'Standard Rate',
    plain: 'A partial maintenance grant for households above the special rate threshold but below the standard threshold. Still worth applying for, it can make a real difference to term spending.',
  },
  {
    term: 'Fee Contribution Grant',
    plain: 'A separate element of the SUSI award that contributes toward your Student Contribution Charge (the €3,000 annual registration fee). Can cover part or all of it, depending on your household income.',
  },
  {
    term: 'Means Testing',
    plain: 'SUSI\'s process of assessing your household\'s income against eligibility thresholds. They\'ll ask for tax records, P60s, and other income evidence to make sure they have the full picture.',
  },
]

// Real, established Irish student financial supports beyond SUSI. Kept
// deliberately general — who it's for and what it broadly covers — rather
// than citing specific euro amounts, thresholds, or deadlines the way the
// SUSI section above does. Those figures change yearly per scheme and we
// don't have a maintained, verified source for each one the way we do for
// SUSI's own published rates — better to send someone to the real page
// than publish a number that might be wrong.
export const OTHER_SCHEMES = [
  {
    name: 'Student Assistance Fund',
    forWho: 'Any student facing financial hardship',
    description: 'A discretionary fund every publicly funded college holds, for students struggling to cover rent, childcare, transport, or other costs of attending, regardless of whether you already get SUSI. Doesn\'t need to be paid back. Apply through your own college\'s Student Assistance Fund or access office, not centrally.',
    link: 'hea.ie',
    tags: ['students'],
    howto: ['Contact the access or student services office at your college.', 'Ask how they take applications and what proof they need.', 'Apply early. The fund is limited each year.'],
  },
  {
    name: '1916 Bursary Fund',
    forWho: 'Students from groups significantly under-represented in higher education',
    description: 'Extra financial and practical support on top of SUSI, for students who are the first in their family to attend college, from a socio-economically disadvantaged background, or from other under-represented groups. Administered through your college\'s access office.',
    link: 'hea.ie',
    url: 'https://1916bursary.ie',
    tags: ['students'],
    howto: ['Take the Criteria Quick Check on 1916bursary.ie.', 'Apply through the online portal when the round opens. The 2026/27 round ran from September to October.'],
  },
  {
    name: 'Fund for Students with Disabilities',
    forWho: 'Students with a physical, sensory, or mental health disability, or a specific learning difficulty',
    description: 'Covers costs SUSI doesn\'t: things like note-takers, assistive technology, or transport related to your disability. Separate from SUSI, and can be claimed alongside it. Apply through your college\'s disability support service.',
    link: 'hea.ie',
    tags: ['students'],
    howto: ['Register with your college disability or access service.', 'Ask them how to apply and what evidence they need.'],
  },
  {
    name: 'Back to Education Allowance',
    forWho: 'Mature students or anyone coming from certain social welfare payments',
    description: 'A weekly payment from the Department of Social Protection for people returning to education from jobseeker\'s or other qualifying payments, so you can study without losing your income support. A different route from SUSI, not a top-up to it, check which one actually applies to your situation.',
    link: 'gov.ie',
    tags: ['students', 'workers'],
    howto: ['Check that you get a qualifying payment from the Department of Social Protection.', 'Read the scheme page on gov.ie and apply through the Department.'],
  },
  {
    name: 'Erasmus+ Grant',
    forWho: 'Anyone doing part of their course abroad',
    description: 'EU funding toward the real cost of studying or working abroad as part of your degree: travel, accommodation, the higher cost of living in some destinations. Administered in Ireland by Léargas, arranged through your college\'s international office.',
    link: 'leargas.ie',
    tags: ['students'],
    howto: ['Talk to your college international or Erasmus office first.', 'They help you apply for the grant with your placement.'],
  },
  {
    name: 'Springboard+',
    forWho: 'Anyone unemployed, returning to the workforce, or looking to upskill, not just current students',
    description: 'State-funded higher education courses, free or heavily subsidised, in areas the economy actually needs people in. Not a grant toward a course you\'re already doing: it funds the course itself. Worth checking even if you\'re not currently in college.',
    link: 'springboardcourses.ie',
    url: 'https://springboardcourses.ie',
    tags: ['students', 'workers'],
    howto: ['Search courses on springboardcourses.ie.', 'Check the entry rules on each course page, then apply to the college that runs it.'],
  },
  {
    name: 'HEAR Scheme',
    forWho: 'School leavers from socio-economically disadvantaged backgrounds',
    description: 'The Higher Education Access Route offers reduced CAO points places and extra college supports to school leavers who meet the financial and social indicators. Applied for alongside your CAO application, with supporting documents submitted separately. Can be combined with SUSI.',
    link: 'accesscollege.ie',
    url: 'https://accesscollege.ie',
    tags: ['students'],
    howto: ['Tick the HEAR option on your CAO application.', 'Send your supporting documents by the HEAR deadline.'],
  },
  {
    name: 'DARE Scheme',
    forWho: 'School leavers with a physical, sensory, mental health, or specific learning difficulty',
    description: 'The Disability Access Route to Education offers reduced CAO points places and dedicated college supports to school leavers whose disability has had a negative impact on their education. Also applied for alongside your CAO application. Can be combined with SUSI.',
    link: 'accesscollege.ie',
    url: 'https://accesscollege.ie',
    tags: ['students'],
    howto: ['Tick the DARE option on your CAO application.', 'Send your supporting documents by the DARE deadline.'],
  },
  {
    name: 'Technological Universities Student Support Fund',
    forWho: 'Students at a Technological University facing financial hardship',
    description: 'A discretionary support fund specific to Ireland\'s Technological Universities, on top of what\'s available through the general Student Assistance Fund. Covers costs like rent, transport, and equipment. Apply through your own TU\'s student services or access office.',
    link: 'hea.ie',
    tags: ['students'],
    howto: ['Ask your TU student services or access office.', 'Bring proof of the costs you are struggling with.'],
  },
  {
    name: 'Skillnet Ireland',
    forWho: 'Anyone looking to build workplace skills, students and graduates included',
    description: 'A state-backed network of enterprise-led training groups offering subsidised, often free, professional and technical training across every sector. Not a maintenance grant, it funds the course or programme itself. Worth checking alongside your studies, not just after you graduate.',
    link: 'skillnetireland.ie',
    url: 'https://www.skillnetireland.ie',
    tags: ['students', 'apprentices', 'workers'],
    howto: ['Search the Skillnet networks on skillnetireland.ie.', 'Contact the network for your sector and ask what is coming up.'],
  },
  {
    name: 'Local Authority Grants',
    forWho: 'Students from a specific county or city, criteria vary by area',
    description: 'Some county and city councils run their own scholarships or bursaries for local students heading into further or higher education, separate from SUSI and often less well known. What\'s available and who qualifies varies significantly by local authority, so check your own county or city council\'s website directly.',
    link: 'gov.ie',
    tags: ['students'],
    howto: ['Look at your county or city council website.', 'Search it for "scholarship" or "bursary" and check the closing date.'],
  },
  {
    name: 'ETB Bursaries',
    forWho: 'Students on a PLC or further education course with an Education and Training Board',
    description: 'Education and Training Boards run their own bursary and hardship support for students on PLC and further education courses, separate from the mainstream SUSI system. Availability and amounts vary by ETB, apply through your own college\'s ETB office.',
    link: 'etbi.ie',
    tags: ['students', 'apprentices'],
    howto: ['Ask the office at your college or your ETB.', 'Check what proof of income they need.'],
  },
  {
    name: 'Tuition fees tax relief',
    forWho: 'Anyone who paid third level tuition fees, student or parent',
    description: 'You can claim tax relief on qualifying fees, including the student contribution, for an approved course at an approved college. The most you can claim is 7,000 euro per course, per person, per academic year. A first slice of the fees, called the disregard, is taken off before relief is worked out. Admin fees, student centre, sports centre and USI levies do not count.',
    link: 'revenue.ie',
    url: 'https://www.revenue.ie/en/personal-tax-credits-reliefs-and-exemptions/education/tuition-fees-paid-for-third-level-education/index.aspx',
    tags: ['students', 'workers'],
    howto: ['Keep your fee receipts and check the course and college are approved.', 'Only the person who actually paid the fees can claim.', 'Claim on revenue.ie with Form IT31 or through your Revenue account.'],
    good: ['Budget 2027 lowered the disregard for 2026, so check the current amount on the page.'],
  },
  {
    name: 'Rent Tax Credit',
    forWho: 'Anyone who pays rent and pays income tax, including part-time workers and apprentices',
    description: 'A tax credit that cuts the income tax you owe. It runs for the tax years 2022 to 2028. For 2024 to 2028 the most is 1,000 euro a year for one person, or 2,000 euro for a jointly assessed married couple or civil partners. It can cover a place you rent to attend work or an approved course.',
    link: 'revenue.ie',
    url: 'https://www.revenue.ie/en/personal-tax-credits-reliefs-and-exemptions/land-and-property/rent-credit/index.aspx',
    tags: ['students', 'apprentices', 'workers'],
    howto: ['Check you pay income tax, as the credit comes off tax you owe.', 'Work out your rent only. Leave out utilities, board and laundry.', 'Claim on your Income Tax Return. Revenue works out the amount for you.'],
    good: ['You need a tax bill to use it against, so a student with no tax paid may not get anything.'],
  },
  {
    name: 'Local Enterprise Office',
    forWho: 'Anyone starting a business, students and graduates included',
    description: 'Every county has a Local Enterprise Office. They run the Start Your Own Business programme, mentoring and training, plus financial supports such as the Feasibility Grant, the Priming Grant and Microfinance Loans. What you can get depends on your idea and your area.',
    link: 'localenterprise.ie',
    url: 'https://www.localenterprise.ie',
    tags: ['students', 'apprentices', 'workers'],
    howto: ['Find your local office on localenterprise.ie.', 'Book a first chat about your idea. It is free.', 'Ask which grant and training fit your stage.'],
    good: ['Talk to them before you spend money on the idea. Some supports only cover costs after you apply.'],
  },
  {
    name: 'FET courses (FETCH)',
    forWho: 'Anyone who wants a practical course, with or without the Leaving Cert',
    description: 'FETCH is the national course hub for Further Education and Training. It was built by SOLAS with Education and Training Boards Ireland. You search by keyword and place, and each listing tells you what it costs, so you know before you apply.',
    link: 'fetchcourses.ie',
    url: 'https://www.fetchcourses.ie',
    tags: ['students', 'apprentices', 'workers'],
    howto: ['Search a keyword and your area on fetchcourses.ie.', 'Open a course and read the entry rules and cost.', 'Register for a FETCH account to apply.'],
  },
  {
    name: 'Apprenticeship supports',
    forWho: 'Anyone doing, or thinking about, an apprenticeship',
    description: 'apprenticeship.ie is the national home for apprenticeships. It lists every programme, how to find an employer and what to expect. As an apprentice you are employed, so your pay and any support during off-the-job training depend on your trade and your employer.',
    link: 'apprenticeship.ie',
    url: 'https://www.apprenticeship.ie',
    tags: ['apprentices'],
    howto: ['Browse the programmes on apprenticeship.ie.', 'Ask your employer and your training provider what you are paid during off-the-job training.', 'Ask your ETB if any extra support applies to you.'],
  },
  {
    name: 'St Vincent de Paul',
    forWho: 'Anyone in hardship who needs help now',
    description: 'A charity that helps people and families in need, through local groups across the country. It is not a grant you apply for. You ask your local group for help with things like food, heat or bills, and they talk it through with you.',
    link: 'svp.ie',
    url: 'https://www.svp.ie',
    tags: ['students', 'apprentices', 'workers'],
    howto: ['Open svp.ie and tap Get help.', 'Find your local office and contact them.', 'Tell them what is going on. It stays private.'],
  },
  {
    name: 'University of Galway scholarships',
    forWho: 'Students at, or applying to, University of Galway',
    description: 'The university lists its own scholarships on one page. Each one has its own rules, closing date and way to apply, so read the ones that match you.',
    link: 'universityofgalway.ie',
    url: 'https://www.universityofgalway.ie/scholarships/',
    tags: ['students'],
    howto: ['Open the scholarships page and read the list.', 'Pick the ones that match your course and background.', 'Note each closing date.'],
  },
  {
    name: 'DCU scholarships',
    forWho: 'Students at, or applying to, Dublin City University',
    description: 'DCU gives scholarships, awards and prizes for academic merit and sport, and has supports for equality, diversity and inclusion, plus international students. Its own page says over 4,000 students benefit every year.',
    link: 'dcu.ie',
    url: 'https://www.dcu.ie/scholarships',
    tags: ['students'],
    howto: ['Open dcu.ie/scholarships and choose the type that fits you.', 'Check the FAQs for how to apply.', 'Note the closing date.'],
  },
  {
    name: 'UL scholarships',
    forWho: 'Students at, or applying to, University of Limerick',
    description: 'UL has awards for academic excellence, sporting achievement, leadership and community work, for undergraduate, postgraduate and international students.',
    link: 'ul.ie',
    url: 'https://www.ul.ie/study/scholarships',
    tags: ['students'],
    howto: ['Open the UL scholarships page.', 'Choose the type that fits you.', 'Check the dates before you apply.'],
  },
]

// Common investing vocabulary for the Investment tab's glossary. The Irish
// tax-specific terms (exit tax, deemed disposal, DIRT) are deliberately
// included, not generic filler, because they're real gaps most beginner
// guides skip, and and the investment partner linked from this tab
// (see InvestmentPartnerPlaceholder) covers exactly these rules.
export const INVEST_TERMS = [
  {
    term: 'Diversification',
    plain: 'Spreading your money across different investments, companies, sectors, asset types, instead of putting it all in one place, so one bad outcome does not wipe out everything you have.',
  },
  {
    term: 'Compounding',
    plain: 'Earning returns not just on the money you put in, but on the returns that money already earned. It is the main reason starting early matters more than starting with a large amount, see "Why Starting Early Matters" above.',
  },
  {
    term: 'ETF (Exchange-Traded Fund)',
    plain: 'A single investment that holds a basket of many shares or bonds, bought and sold like an ordinary share. A common way for beginners to get instant diversification without picking individual companies.',
  },
  {
    term: 'Risk Tolerance',
    plain: 'How much loss you can actually handle, financially and emotionally, without panic-selling at the worst possible time. It is personal: two people the same age can reasonably have very different answers.',
  },
  {
    term: 'Exit Tax & Deemed Disposal',
    plain: 'Many EU-domiciled funds and ETFs are taxed in Ireland under a separate "exit tax" regime rather than standard Capital Gains Tax, and can trigger a taxable event every 8 years even if you never sold ("deemed disposal"). Rates and rules change, always confirm the current position on revenue.ie before investing. This is one of the specific things Zainab covers in her sessions below.',
  },
  {
    term: 'DIRT',
    plain: 'Deposit Interest Retention Tax, deducted automatically from interest earned in Irish bank and credit union savings accounts. It applies to savings interest, not investment growth, but the two are often mixed up.',
  },
]

export const APPLICATION_STEPS = [
  'Apply online at susi.ie (opens April/May each year)',
  'Have all household PPS numbers ready before you start',
  'Gather household income evidence: P60s, Form 11, or Revenue records from the relevant tax year',
  'Have your CAO/college offer letter or student ID ready to confirm your course',
  'Submit your application and supporting documents through the online portal',
  'Monitor your application status: SUSI will contact you if more documents are needed',
  'Decisions typically arrive within 4 to 8 weeks of submitting all documents',
]

export const DEFAULT_EXPENSES = [
  { id: 10, label: 'Rent / Accommodation', amount: '' },
  { id: 11, label: 'Food & Groceries',     amount: '' },
  { id: 12, label: 'Transport',            amount: '' },
  { id: 13, label: 'Course materials',     amount: '' },
  { id: 14, label: 'Utilities',            amount: '' },
  { id: 15, label: 'Going out',            amount: '' },
  { id: 16, label: 'Subscriptions',        amount: '' },
]

// Seeded once per user the first time they have zero goals on file (tracked
// locally so deliberately deleting every goal afterward doesn't bring them
// back) — matches the "Emergency Fund" / "Holiday Savings" defaults the
// screen used to ship with, now real Supabase rows instead of blank
// AsyncStorage placeholders.
export const GOALS_SEEDED_KEY_PREFIX = 'ub_goals_seeded_'

export const DEFAULT_GOAL_SEEDS = [
  { name: 'Emergency Fund',  target_amount: 500, icon: 'ShieldCheck' },
  { name: 'Holiday Savings', target_amount: 300, icon: 'Plane' },
]

