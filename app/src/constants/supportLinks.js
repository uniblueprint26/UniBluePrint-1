// Support services shown in Campus Connect, for each kind of community.
//
// Student: your college's own student services, plus SUSI and the in-app Wellbeing page.
// Apprentice: the National Apprenticeship Office, your training provider, Wellbeing.
// Worker: employment rights, the Workplace Relations Commission, money advice, Wellbeing.
//
// Every web link is an official site. For a college we have checked, the link goes straight
// to its own page (data/institutionLinks.js). For any other college or training provider it
// opens a search for that name, which never goes out of date. Plain copy, no prices, no promises.

import { officialLinkFor } from '../data/institutionLinks'

const search = (name, words) => `https://www.google.com/search?q=${encodeURIComponent(`${name} ${words}`)}`

export const WELLBEING_ROW = {
  key: 'wellbeing',
  label: 'Wellbeing and helplines',
  hint: 'Free Irish supports, in the app',
  route: 'LifestyleWellbeing',
}

// userType is the profile's user_type. institution is the member's campus,
// training provider or industry, if they set one. short is its display name.
function collegeRow(institution, name) {
  const link = officialLinkFor(institution, name)
  if (link?.kind === 'services') return { key: 'college', label: `Student services at ${name}`, hint: 'Opens their page', url: link.url }
  if (link) return { key: 'college', label: `${name} website`, hint: 'Opens their website', url: link.url }
  return { key: 'college', label: `Student services at ${name}`, hint: 'Opens a search for their page', url: search(name, 'student services') }
}

function providerRow(institution, name) {
  const link = officialLinkFor(institution, name)
  if (link) return { key: 'provider', label: `Support at ${name}`, hint: 'Opens their page', url: link.url }
  return { key: 'provider', label: `Support at ${name}`, hint: 'Opens a search for their page', url: search(name, 'student support') }
}

export function supportFor(userType, institution, short) {
  const name = (short || institution || '').trim()

  if (userType === 'apprentice') {
    return {
      sub: 'Help for apprentices, and national supports.',
      rows: [
        { key: 'nao', label: 'Apprenticeship support', hint: 'apprenticeship.ie', url: 'https://www.apprenticeship.ie' },
        name
          ? providerRow(institution, name)
          : { key: 'etb', label: 'Your training provider', hint: 'etbi.ie', url: 'https://www.etbi.ie' },
        WELLBEING_ROW,
      ],
    }
  }

  if (userType === 'worker') {
    return {
      sub: 'Help at work and with money, and national supports.',
      rows: [
        { key: 'rights', label: 'Your employment rights', hint: 'citizensinformation.ie', url: 'https://www.citizensinformation.ie' },
        { key: 'wrc', label: 'Workplace Relations Commission', hint: 'workplacerelations.ie', url: 'https://www.workplacerelations.ie' },
        { key: 'mabs', label: 'Money advice (MABS)', hint: 'mabs.ie', url: 'https://www.mabs.ie' },
        WELLBEING_ROW,
      ],
    }
  }

  if (userType === 'gap_year') {
    return {
      sub: 'Ideas for your year, and national supports.',
      rows: [
        { key: 'careers', label: 'Careers and courses', hint: 'careersportal.ie', url: 'https://www.careersportal.ie' },
        { key: 'info', label: 'Citizens Information', hint: 'citizensinformation.ie', url: 'https://www.citizensinformation.ie' },
        WELLBEING_ROW,
      ],
    }
  }

  // Students.
  return {
    sub: name ? `Help at ${name}, and national supports.` : 'Help at your college, and national supports.',
    rows: [
      name
        ? collegeRow(institution, name)
        : { key: 'college', label: 'Find your college student services', hint: 'Add your college in Settings', url: search('Irish college', 'student services') },
      { key: 'susi', label: 'Student grants (SUSI)', hint: 'susi.ie', url: 'https://www.susi.ie' },
      WELLBEING_ROW,
    ],
  }
}

// The one link pinned at the top of Campus Connect, under the title. It is the
// first row of the support list that fits the member: their college's student
// services, their training provider, or the national page for workers and a gap year.
// Returns { label, url } or null.
export function topSupportLink(userType, institution, short) {
  const rows = supportFor(userType, institution, short).rows
  const row = rows.find(r => r.url && (r.key === 'college' || r.key === 'provider')) || rows.find(r => r.url)
  return row ? { label: row.label, url: row.url } : null
}
