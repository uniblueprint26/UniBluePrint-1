// Sends a "we got your submission" confirmation email via Resend, right
// after a public form (ContactPage's 3 tabs, ForUniversitiesPage,
// ForBusinessesPage, the newlook enquiry forms) writes its row to Supabase.
//
// Deploy: supabase functions deploy send-form-confirmation --no-verify-jwt
// (--no-verify-jwt because these forms are filled out by anonymous
// visitors with no Supabase session — same trust level as the table
// insert itself, which already allows anon with a rate-limit trigger.
// This function does its own light validation instead of relying on
// Supabase auth.)
//
// Required Edge Function secret:
//   RESEND_API_KEY — from resend.com. Until this is set, the function
//   responds 200 with sent:false rather than erroring, so a missing key
//   never surfaces as a broken submission — the on-page "we got it"
//   success state (SuccessCard) already covers that; this email is a
//   nice-to-have on top of it, not a dependency of it.
//
// Called from the client as a fire-and-forget: the form's own success
// state is set from the table insert succeeding, not from this call, so
// a Resend outage or missing key never blocks or errors the form.
//
// Safety: this is a public endpoint, so it never trusts the "to" address on its own. It only
// sends if a row with that same email was saved in the matching table in the last 15 minutes
// (see _shared/formSubmissions.ts). The name is cleaned, length capped and HTML escaped, and the
// address is validated. Needs SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY, both injected by Supabase.

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')
const FROM_ADDRESS = Deno.env.get('CONFIRMATION_FROM_ADDRESS') || 'UniBlueprint <hello@uniblueprint.ie>'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

import { cleanEmail, cleanText, escapeHtml, hasFreshSubmission, MAX_NAME } from '../_shared/formSubmissions.ts'

type TemplateFn = (name: string) => { subject: string; body: string }

// One line per kind on what happens next, matching the copy each page's
// on-screen success card already promises, so the email doesn't contradict
// the page. There is no early access email: the waitlist sends none.
const TEMPLATES: Record<string, TemplateFn> = {
  general: name => ({
    subject: 'We got your message',
    body: `Thanks for reaching out${name ? `, ${name}` : ''}. Our team has your message and will get back to you within 2 business days.`,
  }),
  partnership: name => ({
    subject: 'Thanks for your interest in partnering with UniBlueprint',
    body: `Thanks for getting in touch${name ? `, ${name}` : ''} about a partnership. We will review the details and reply within 2 business days.`,
  }),
  team: name => ({
    subject: 'We got your application',
    body: `Thanks for applying to join the team${name ? `, ${name}` : ''}. We review every application personally and will follow up within 2 business days.`,
  }),
  university: name => ({
    subject: 'Thanks for your interest in UniBlueprint for Universities',
    body: `Thanks for reaching out${name ? `, ${name}` : ''} about bringing UniBlueprint to your institution. Our team will follow up within 2 business days.`,
  }),
  business: name => ({
    subject: 'Thanks for your interest in UniBlueprint for Businesses',
    body: `Thanks for reaching out${name ? `, ${name}` : ''} about the Lifestyle Blueprint. Our team will follow up within 2 business days.`,
  }),
}

// Where each kind of form saves its row. The email must match one of these.
const TABLES: Record<string, string[]> = {
  general: ['general_enquiries'],
  partnership: ['partnership_enquiries'],
  team: ['team_applications', 'handler_applications', 'coach_applications', 'ambassador_applications'],
  university: ['university_enquiries'],
  business: ['business_enquiries'],
}

function renderHtml(subject: string, body: string): string {
  return `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#F5F0E8;font-family:'DM Sans',Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F5F0E8;padding:40px 24px;">
      <tr><td align="center">
        <table role="presentation" width="100%" style="max-width:480px;background:#FFFFFF;border-radius:12px;overflow:hidden;">
          <tr><td style="background:#1E3A5F;padding:28px 32px;">
            <span style="font-family:Georgia,serif;font-size:20px;color:#F5F0E8;">UniBlueprint</span>
          </td></tr>
          <tr><td style="padding:32px;">
            <h1 style="font-family:Georgia,serif;font-size:22px;color:#1E3A5F;margin:0 0 16px;">${escapeHtml(subject)}</h1>
            <p style="font-size:15px;line-height:1.6;color:#374151;margin:0;">${body}</p>
          </td></tr>
          <tr><td style="padding:0 32px 32px;">
            <p style="font-size:12px;color:#9CA3AF;margin:0;">UniBlueprint · Ireland</p>
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`
}

Deno.serve(async req => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS })
  }

  try {
    const { kind, to, name } = await req.json()

    const template = typeof kind === 'string' && Object.prototype.hasOwnProperty.call(TEMPLATES, kind) ? TEMPLATES[kind] : undefined
    if (!template) {
      return new Response(JSON.stringify({ error: 'Unknown kind' }), {
        status: 422, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
      })
    }
    const address = cleanEmail(to)
    if (!address) {
      return new Response(JSON.stringify({ error: 'Missing or invalid "to" address' }), {
        status: 422, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
      })
    }

    if (!RESEND_API_KEY) {
      // Not configured yet. Not an error the caller should surface.
      return new Response(JSON.stringify({ sent: false, reason: 'RESEND_API_KEY not configured' }), {
        status: 200, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
      })
    }

    // Send only to the address that was stored with a form saved a moment ago.
    if (!(await hasFreshSubmission(TABLES[kind], address))) {
      return new Response(JSON.stringify({ sent: false, reason: 'No matching recent submission' }), {
        status: 403, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
      })
    }

    const { subject, body } = template(escapeHtml(cleanText(name, MAX_NAME)))

    const resendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: FROM_ADDRESS,
        to: address,
        subject,
        html: renderHtml(subject, body),
      }),
    })

    if (!resendRes.ok) {
      const detail = await resendRes.text()
      console.error('Resend send failed:', resendRes.status, detail)
      return new Response(JSON.stringify({ sent: false, error: 'Failed to send confirmation email' }), {
        status: 502, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
      })
    }

    return new Response(JSON.stringify({ sent: true }), {
      status: 200, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    console.error('send-form-confirmation error:', err)
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : 'Unknown error' }), {
      status: 502, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
    })
  }
})
