import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { getUTM, parseDbError, sendFormConfirmation, notifyTeam } from '../ui/Form'

// One generic form. Each exported form below says which existing table it writes to.
// All of them have the same safeguards as the old pages: a hidden honeypot, UTM capture,
// a confirmation email and (where it exists) a note to the team.

const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function EnquiryForm({ id, fields, submit, label, successTitle, successText, extraNote }) {
  const [vals, setVals] = useState(() => Object.fromEntries(fields.map((f) => [f.key, f.initial || ''])))
  const [state, setState] = useState('idle')
  const [message, setMessage] = useState('')
  const [hp, setHp] = useState('')
  const set = (k) => (e) => setVals((v) => ({ ...v, [k]: e.target.value }))

  async function onSubmit(e) {
    e.preventDefault()
    if (hp) { setState('ok'); return }
    const emailField = fields.find((f) => f.type === 'email')
    if (emailField && !EMAIL_OK.test(String(vals[emailField.key]).trim())) {
      setState('bad'); setMessage('That email does not look right. Check it and try again.'); return
    }
    setState('loading')
    const { error } = await submit(vals)
    if (error) { setState('bad'); setMessage(parseDbError(error)); return }
    setState('ok')
  }

  if (state === 'ok') {
    return <div className="nw-msg ok" role="status" aria-live="polite"><b>{successTitle}</b>{successText}</div>
  }
  return (
    <form className="nw-form" id={id} onSubmit={onSubmit}>
      {fields.map((f) => {
        if (f.showIf && !f.showIf(vals)) return null
        const fid = `${id}-${f.key}`
        return (
          <div className="nw-fld" key={f.key}>
            <label htmlFor={fid}>{f.label}{f.required ? '' : ' (optional)'}</label>
            {f.hint ? <p className="nw-fine" style={{ margin: '0 0 2px' }}>{f.hint}</p> : null}
            {f.type === 'select' ? (
              <select id={fid} className="nw-in" value={vals[f.key]} onChange={set(f.key)} required={f.required}>
                <option value="">Select</option>
                {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            ) : f.type === 'textarea' ? (
              <textarea id={fid} className="nw-in" value={vals[f.key]} onChange={set(f.key)} required={f.required} placeholder={f.placeholder || ''} />
            ) : (
              <input id={fid} className="nw-in" type={f.type || 'text'} value={vals[f.key]} onChange={set(f.key)} required={f.required} placeholder={f.placeholder || ''} autoComplete={f.autoComplete} />
            )}
          </div>
        )
      })}
      <input className="nw-hp" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={hp} onChange={(e) => setHp(e.target.value)} />
      {state === 'bad' && <div className="nw-msg bad" role="alert"><b>Something went wrong.</b>{message}</div>}
      {extraNote}
      <p className="nw-fine">By sending this you agree to our <Link to="/terms" style={{ textDecoration: 'underline' }}>Terms</Link> and <Link to="/privacy" style={{ textDecoration: 'underline' }}>Privacy policy</Link>.</p>
      <button className="nw-btn nw-p" type="submit" disabled={state === 'loading'} style={{ alignSelf: 'flex-start' }}>{state === 'loading' ? 'Sending...' : label}</button>
    </form>
  )
}

const utm = () => {
  const { utm_source, utm_medium, utm_campaign } = getUTM()
  return { utm_source: utm_source || null, utm_medium: utm_medium || null, utm_campaign: utm_campaign || null }
}

export function PartnerForm() {
  const fields = [
    { key: 'business_name', label: 'Business name', required: true },
    { key: 'contact_name', label: 'Your name', required: true, autoComplete: 'name' },
    { key: 'role', label: 'Your role', required: true },
    { key: 'email', label: 'Email', type: 'email', required: true, autoComplete: 'email' },
    { key: 'phone', label: 'Phone', type: 'tel' },
    { key: 'business_type', label: 'Type of business', type: 'select', required: true, options: ['Food & Drink', 'Fitness', 'Beauty', 'Shopping', 'Creative', 'Services', 'Travel', 'Entertainment', 'Other'] },
    { key: 'message', label: 'The offer you have in mind', type: 'textarea', required: true, placeholder: 'For example: 10% off all drinks for members, Monday to Friday.' },
  ]
  return (
    <EnquiryForm
      id="partner-form" fields={fields} label="Send application"
      successTitle="Thanks, we have it." successText="We review every application before a listing goes live. We reply within 2 business days."
      submit={async (v) => {
        const res = await supabase.from('business_enquiries').insert([{ ...v, ...utm(), status: 'pending' }])
        if (!res.error) { sendFormConfirmation('business', v.email, v.contact_name); notifyTeam('business_enquiry', v.email, v.contact_name) }
        return res
      }}
    />
  )
}

export function UniversityForm() {
  const fields = [
    { key: 'institution_name', label: 'Institution name', required: true },
    { key: 'contact_name', label: 'Your name', required: true, autoComplete: 'name' },
    { key: 'role', label: 'Your role', required: true },
    { key: 'email', label: 'Email', type: 'email', required: true, autoComplete: 'email' },
    { key: 'phone', label: 'Phone', type: 'tel' },
    { key: 'message', label: 'What are you interested in?', type: 'textarea', required: true, placeholder: 'Partnership, integration or a general chat.' },
  ]
  return (
    <EnquiryForm
      id="uni-form" fields={fields} label="Send enquiry"
      successTitle="Thanks, we have it." successText="We reply within 2 business days."
      submit={async (v) => {
        const res = await supabase.from('university_enquiries').insert([{ ...v, ...utm(), status: 'pending' }])
        if (!res.error) { sendFormConfirmation('university', v.email, v.contact_name); notifyTeam('university_enquiry', v.email, v.contact_name) }
        return res
      }}
    />
  )
}

const SUBJECTS = ['General question', 'My account', 'A service I received', 'Billing or payment', 'Technical issue', 'Media or press', 'Other']

export function ContactForm() {
  const fromUrl = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('subject') || '' : ''
  const fields = [
    { key: 'name', label: 'Your name', required: true, autoComplete: 'name' },
    { key: 'email', label: 'Email', type: 'email', required: true, autoComplete: 'email' },
    { key: 'subject', label: 'Subject', type: 'select', required: true, options: SUBJECTS, initial: SUBJECTS.includes(fromUrl) ? fromUrl : '' },
    { key: 'message', label: 'Message', type: 'textarea', required: true },
  ]
  return (
    <EnquiryForm
      id="contact-form" fields={fields} label="Send message"
      successTitle="Thanks, we have it." successText="We reply within 2 business days."
      submit={async (v) => {
        const res = await supabase.from('general_enquiries').insert([{ ...v, ...utm(), status: 'pending' }])
        if (!res.error) { sendFormConfirmation('general', v.email, v.name); notifyTeam('general_enquiry', v.email, v.name) }
        return res
      }}
    />
  )
}

const TEAMS = ['Outreach', 'Marketing', 'Finance', 'Tech', 'Legal']

// Placement applications go into the existing team_applications table (role says which team).
export function PlacementForm() {
  const fields = [
    { key: 'name', label: 'Full name', required: true, autoComplete: 'name' },
    { key: 'college', label: 'College or university', required: true },
    { key: 'programme', label: 'Programme', required: true },
    { key: 'year', label: 'Year of study', type: 'select', required: true, options: ['1st', '2nd', '3rd', '4th', 'Postgrad'] },
    { key: 'team', label: 'Team you are interested in', type: 'select', required: true, options: TEAMS },
    { key: 'dates', label: 'Placement dates', placeholder: 'For example: spring semester' },
    { key: 'email', label: 'Email', type: 'email', required: true, autoComplete: 'email' },
    { key: 'cv', label: 'Link to your CV or LinkedIn', placeholder: 'https://' },
    { key: 'why', label: 'Why UniBlueprint?', type: 'textarea', required: true },
  ]
  return (
    <EnquiryForm
      id="placement-form" fields={fields} label="Send application"
      successTitle="Thanks, we have it." successText="We reply within 2 business days."
      submit={async (v) => {
        const message = [`Programme: ${v.programme}`, `Year: ${v.year}`, `Team: ${v.team}`, v.dates && `Dates: ${v.dates}`, v.cv && `CV or LinkedIn: ${v.cv}`, '', v.why].filter((x) => x !== undefined && x !== false).join('\n')
        const res = await supabase.from('team_applications').insert([{ name: v.name, email: v.email, role: `Placement: ${v.team}`, university: v.college, message, ...utm(), status: 'pending' }])
        if (!res.error) { sendFormConfirmation('team', v.email, v.name); notifyTeam('team_application', v.email, v.name) }
        return res
      }}
    />
  )
}

// One question per team, so each team hears something that fits its own work.
const TEAM_Q = {
  Outreach: { label: 'Have you reached out to people or organisations before?', hint: 'For a society, a job or a project. Tell us what you did.' },
  Marketing: { label: 'Share something you have made or run', hint: 'A post, a design, a video or a page. A link is great.' },
  Finance: { label: 'What have you done with numbers?', hint: 'Study, a job, a society treasurer role or your own budgeting. No experience needed.' },
  Tech: { label: 'What do you build with?', hint: 'Languages, tools or a project link. No experience needed to start.' },
  Legal: { label: 'What draws you to law and data protection?', hint: 'Work on this team is checked by a qualified person. It is not legal advice.' },
}
const ROUTES = ['Academic placement', 'Part time', 'Volunteer', 'Not sure yet']
const HOURS = ['2-3 hrs/week', '3-5 hrs/week', '5-10 hrs/week', '10+ hrs/week']
const TEAM_ROLE = { Tech: 'Tech & Development' }

// Anyone can apply to a team, with or without a college placement. Same table as the
// placement form (team_applications). The role column says which team.
export function TeamForm() {
  const fromUrl = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('team') : ''
  const fields = [
    { key: 'name', label: 'Full name', required: true, autoComplete: 'name' },
    { key: 'email', label: 'Email', type: 'email', required: true, autoComplete: 'email' },
    { key: 'team', label: 'Team you want to join', type: 'select', required: true, options: TEAMS, initial: TEAMS.includes(fromUrl) ? fromUrl : '' },
    { key: 'route', label: 'How would you like to join?', type: 'select', required: true, options: ROUTES },
    { key: 'college', label: 'College, university or workplace', placeholder: 'If you have one' },
    { key: 'hours', label: 'How many hours a week can you give?', type: 'select', required: true, options: HOURS },
    ...TEAMS.map((tm) => ({ key: `q_${tm}`, label: TEAM_Q[tm].label, hint: TEAM_Q[tm].hint, type: 'textarea', showIf: (v) => v.team === tm })),
    { key: 'cv', label: 'Link to your CV, LinkedIn or work', placeholder: 'https://', showIf: (v) => v.team !== '' && v.team !== 'Legal' },
    { key: 'why', label: 'Why do you want to join UniBlueprint?', type: 'textarea', required: true },
  ]
  return (
    <EnquiryForm
      id="team-form" fields={fields} label="Send application"
      successTitle="Thanks, we have it." successText="We reply within 2 business days."
      submit={async (v) => {
        const extra = v[`q_${v.team}`]
        const message = [`Team: ${v.team}`, `How: ${v.route}`, v.cv && `CV or LinkedIn: ${v.cv}`, '', v.why].filter((x) => x !== undefined && x !== false).join('\n')
        const role = v.route === 'Academic placement' ? `Placement: ${v.team}` : (TEAM_ROLE[v.team] || v.team)
        const res = await supabase.from('team_applications').insert([{ name: v.name, email: v.email, role, university: v.college || null, message, commitment_hours: v.hours, experience_notes: extra || null, ...utm(), status: 'pending' }])
        if (!res.error) { sendFormConfirmation('team', v.email, v.name); notifyTeam('team_application', v.email, v.name) }
        return res
      }}
    />
  )
}

// Colleges asking for an induction call go into the existing partnership_enquiries table.
export function CollegeCallForm() {
  const fields = [
    { key: 'organisation', label: 'College or university', required: true },
    { key: 'contact_name', label: 'Your name', required: true, autoComplete: 'name' },
    { key: 'role', label: 'Your role', required: true },
    { key: 'email', label: 'Email', type: 'email', required: true, autoComplete: 'email' },
    { key: 'message', label: 'Anything we should know?', type: 'textarea' },
  ]
  return (
    <div style={{ background: 'var(--panel)', border: '1px solid var(--line)', borderRadius: 18, padding: 20 }}>
      <h3 style={{ font: '400 22px var(--serif)', margin: '0 0 4px' }}>Book an induction call</h3>
      <p style={{ margin: '0 0 14px', color: 'var(--muted)', fontSize: 14 }}>Tell us who you are and we will find a time that suits your department.</p>
      <EnquiryForm
        id="college-call-form" fields={fields} label="Request a call"
        successTitle="Thanks, we have it." successText="We will be in touch within 2 business days to find a time."
        submit={async (v) => {
          const res = await supabase.from('partnership_enquiries').insert([{ organisation: v.organisation, contact_name: v.contact_name, email: v.email, type: 'College placements call', message: `Role: ${v.role}${v.message ? `\n\n${v.message}` : ''}`, ...utm(), status: 'pending' }])
          if (!res.error) { sendFormConfirmation('partnership', v.email, v.contact_name); notifyTeam('partnership_enquiry', v.email, v.contact_name) }
          return res
        }}
      />
    </div>
  )
}
