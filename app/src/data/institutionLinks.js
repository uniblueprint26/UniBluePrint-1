// Official student pages for colleges, by institution id (see institutions.js).
//
// Every address here was opened and checked, or came from the college's own site
// search results. Nothing is guessed. A college with no entry falls back to a web search
// in constants/supportLinks.js. Add or fix entries as colleges move their pages.
//
// `services` is a student services or support page. `site` is the college's own home page,
// used only where no services page has been checked.

import { INSTITUTIONS } from './institutions'

const TUS = 'https://tus.ie/campus-life/'
const ATU = 'https://www.atu.ie/student-life'
const MTU = 'https://www.mtu.ie/student-services/'
const SETU = 'https://www.setu.ie/current-students/student-support-services'

export const INSTITUTION_LINKS = {
  // Universities
  ucd: { services: 'https://www.ucd.ie/students/' },
  tcd: { services: 'https://www.tcd.ie/students/' },
  ucc: { services: 'https://www.ucc.ie/en/students/' },
  ug: { services: 'https://www.universityofgalway.ie/student-life/' },
  dcu: { services: 'https://www.dcu.ie/students' },
  ul: { services: 'https://www.ul.ie/students' },
  mu: { services: 'https://www.maynoothuniversity.ie/student-services/hub' },
  // Technological universities
  tu_dublin: { services: 'https://www.tudublin.ie/for-students/student-services-and-support/' },
  tus_athlone: { services: TUS },
  tus_midwest: { services: TUS },
  atu_galway: { services: ATU },
  atu_sligo: { services: ATU },
  atu_donegal: { services: ATU },
  atu_mayo: { services: ATU },
  setu_waterford: { services: SETU },
  setu_carlow: { services: SETU },
  mtu_cork: { services: MTU },
  mtu_kerry: { services: MTU },
  dkit: { services: 'https://www.dkit.ie/study/undergraduate/student-life' },
  // Specialist and private colleges
  rcsi: { services: 'https://www.rcsi.com/dublin/student-life' },
  ncad: { services: 'https://www.ncad.ie/student-life/' },
  iadt: { services: 'https://iadt.ie/services/institute-student-services/' },
  nci: { services: 'https://www.ncirl.ie/Students/Student-Services' },
  mic: { services: 'https://www.mic.ul.ie/current-students/student-supports' },
  marino: { services: 'https://www.mie.ie/student_life/student_support_services/' },
  griffith: { services: 'https://www.griffith.ie/learnerhub' },
  dbs: { services: 'https://www.dbs.ie/student-life' },
  portobello: { services: 'https://portobelloinstitute.com/student-life/' },
  carlow_college: { services: 'https://carlowcollege.ie/student-supports/' },
  acd: { services: 'https://www.acd.ie/student-life/' },
  bimm: { services: 'https://www.bimm.ie/student-support/' },
  // Northern Ireland
  qub: { services: 'https://www.qub.ac.uk/directorates/sgc/' },
  ulster: { services: 'https://www.ulster.ac.uk/know/support' },
  stranmillis: { services: 'https://www.stran.ac.uk/student-life/' },
  stmarys_belfast: { services: 'https://www.stmarys-belfast.ac.uk/college-life/support-health-and-wellbeing/' },
  belfast_met: { services: 'https://www.belfastmet.ac.uk/life-at-the-met/students-support' },
  nwrc: { services: 'https://www.nwrc.ac.uk/student-support' },
  nrc: { services: 'https://www.nrc.ac.uk/supporting-students/student-services' },
  serc: { services: 'https://www.serc.ac.uk/support/pastoral-care' },
  swc: { services: 'https://swc.ac.uk/college-life/support' },
  // Further education: home pages only for now, except where a support page was checked
  liberties: { site: 'https://libertiescollege.ie/' },
  marino_cfe: { site: 'https://marinocfe.ie/' },
  plunket: { site: 'https://plunketcollege.ie/' },
  rathmines_cfe: { site: 'https://www.rathminescollege.ie/' },
  ringsend_cfe: { site: 'https://ringsendcollege.ie/' },
  bife: { site: 'https://www.bife.ie/' },
  dife: { site: 'https://www.dife.ie/' },
  mallow_cfe: { site: 'https://mallowcampus.ie/' },
  kerry_college: { site: 'https://kerrycollege.ie/' },
  nenagh_cfe: { site: 'https://www.nenaghcollege.ie/' },
  cavan_fe: { site: 'https://www.cavaninstitute.ie/' },
  portlaoise_cfe: { site: 'https://portlaoisecollege.ie/' },
  dundrum_cfe: { site: 'https://cfedundrum.com/' },
  inchicore_cfe: { site: 'https://inchicorecollege.ie/' },
  whitehall_cfe: { site: 'https://whitehallcollege.com/' },
  newbridge_cfe: { site: 'https://www.newbridgecollege.ie/' },
  lcfe: { site: 'https://collegeoffet.ie/' },
  ennis_cfe: { site: 'https://collegeoffet.ie/' },
  gti: { site: 'https://www.gti.ie/' },
  mayo_cfe: { site: 'https://mayocollege.ie/' },
  donegal_cfe: { site: 'https://donegalcollege.ie/' },
  crana_college: { site: 'https://www.cranacollege.com/' },
  longford_cfe: { site: 'https://lwetbfet.ie/' },
  mullingar_cfe: { site: 'https://lwetbfet.ie/' },
  coliste_dhulagh: { site: 'https://www.dhulaigh.ie/' },
  coliste_ide: { site: 'https://www.colaisteide.ie/' },
  scb: { site: 'https://www.bcfe.ie/' },
  // Added 18 Dec 2026 (each opened and checked). Shannon College is now part of University of Galway.
  // Senior College Dun Laoghaire is now Blackrock Further Education Institute.
  shannon_hotel: { services: 'https://universityofgalway.ie/shannoncollege/student-life/studentwelfaresupport/' },
  pulse_college: { site: 'https://www.pulsecollege.com/' },
  scdl: { services: 'https://www.bfei.ie/students/support-services' },
  bcfe: { site: 'https://www.ballsbridgecollege.com/' },
  sallynoggin_cfe: { site: 'https://www.scfe.ie/' },
  ballina_cfe: { site: 'https://mayocollege.ie/' }, // Ballina campus of Mayo College of FET
  tullamore_cfe: { site: 'https://www.loetb.ie/tullamore-fetc' },
  kilkenny_cfe: { site: 'https://ormondecollege.ie/' },
  wexford_cfe: { site: 'https://www.wwetb.ie/fet-centres/wexford-college-of-further-education-and-training/' },
  sligo_cfe: { site: 'https://msletb.ie/school/sligo-college-of-further-education/' },
  westcork_cfe: { site: 'https://www.westcorkcampus.ie/' },
  pearse_cfe: { site: 'https://www.crumlincollege.ie/' }, // Pearse and Crumlin colleges merged
  carrickonshannon_cfe: { site: 'https://leitrimcollege.ie/' }, // Leitrim College of FET, Carrick-on-Shannon
  dundalk_cfe: { site: 'https://ofi.ie/' },
  wcfe: { services: 'https://www.wcfe.ie/page/Student-Support-Services/50462/Index.html' },
  enniscorthy_cfe: { site: 'https://www.enniscorthyccfe.ie/' },
  csn: { site: 'https://tramoreroadcampus.ie/' },
  monaghan_cfe: { site: 'https://monaghaninstitute.ie/' },
  dungarvan_cfe: { site: 'https://www.dungarvancollege.ie/' },
  wicklow_cfe: { site: 'https://www.wicklowfetc.ie/' },
  stillorgan_cfe: { services: 'https://stillorgancollege.ie/Student-Support/Index.html' },
}

// The official page for a member's college, or null when none is checked yet.
// institution is the full name as saved on the profile; short is the display name.
export function officialLinkFor(institution, short) {
  const name = (institution || '').trim().toLowerCase()
  const sh = (short || '').trim().toLowerCase()
  const inst = INSTITUTIONS.find(i => i.name.toLowerCase() === name)
    || (sh ? INSTITUTIONS.find(i => i.short.toLowerCase() === sh) : null)
  const entry = inst ? INSTITUTION_LINKS[inst.id] : null
  if (!entry) return null
  if (entry.services) return { url: entry.services, kind: 'services' }
  if (entry.site) return { url: entry.site, kind: 'site' }
  return null
}
