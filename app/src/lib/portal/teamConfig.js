// Task types and phases for every team. A task's phase moves forward; the last phase means done.
// Team numbers are counted from these tasks, so moving a task updates the numbers.
export const GENERAL = { key: 'general', label: 'Task', phases: ['To do', 'Doing', 'Done'] }

const k = (key, label, phases) => ({ key, label, phases })

export const KINDS = {
  outreach: [
    k('partner', 'Partner outreach', ['Spotted', 'Contacted', 'Replied', 'Signed']),
    k('creator', 'Creator outreach', ['Spotted', 'Reached out', 'Replied', 'Confirmed']),
    k('campaign_idea', 'Campaign idea', ['Idea', 'Pitched', 'Approved', 'Launched']),
    k('idea', 'Idea', ['New', 'Reviewing', 'Planned', 'Done']),
    k('follow_up', 'Follow-up', ['To do', 'Chased', 'Done']),
  ],
  marketing: [
    k('shoot', 'Shoot', ['Idea', 'Planned', 'Shot', 'Edited']),
    k('moodboard', 'Moodboard', ['Draft', 'Review', 'Approved']),
    k('campaign', 'Campaign', ['Planning', 'Live', 'Wrapped']),
    k('cast', 'Cast', ['Shortlist', 'Offered', 'Confirmed']),
    k('model_contact', 'Model contact', ['To contact', 'Contacted', 'Replied', 'Booked']),
    k('creative_direction', 'Creative direction', ['Brief', 'Concept', 'Approved']),
    k('content', 'Content', ['Idea', 'Making', 'Posted']),
  ],
  finance: [
    k('invoice', 'Invoice', ['To raise', 'Sent', 'Paid']),
    k('receipt', 'Receipt', ['To log', 'Logged']),
    k('report', 'Report', ['Draft', 'Review', 'Sent']),
    k('pricing_idea', 'Offer or pricing idea', ['Idea', 'Modelled', 'Approved']),
    k('money_decision', 'Money request', ['Waiting', 'Decided']),
  ],
  tech: [
    k('bug', 'Bug', ['Reported', 'Fixing', 'Fixed']),
    k('idea', 'Idea', ['New', 'Reviewing', 'Building', 'Shipped']),
    k('triage', 'Idea to triage', ['New', 'Reviewing', 'Triaged']),
    k('release', 'Release', ['Planned', 'Building', 'Submitted', 'In review', 'Live']),
    k('ops_request', 'From Operations', ['Raised', 'Fixing', 'Fixed']),
  ],
  legal: [
    k('compliance', 'Compliance check', ['To check', 'Checking', 'Passed']),
    k('policy', 'Policy review', ['Draft', 'Review', 'Published']),
    k('gdpr', 'GDPR request', ['Received', 'Handling', 'Closed']),
    k('contract', 'Contract', ['To send', 'Sent', 'Signed']),
  ],
  operations: [
    k('announcement', 'Announcement', ['Draft', 'Scheduled', 'Sent']),
    k('event', 'Event', ['Idea', 'Planning', 'Confirmed', 'Done']),
    k('shift', 'Shift cover', ['Needs cover', 'Covered', 'Done']),
    k('tech_request', 'Request to Tech', ['Raised', 'With tech', 'Fixed']),
    k('escalation', 'Escalation', ['Raised', 'Handling', 'Resolved']),
    k('ticket', 'Ticket', ['Unclaimed', 'Claimed', 'Resolved']),
  ],
  handler: [k('ticket', 'Ticket', ['Unclaimed', 'Claimed', 'Resolved'])],
  founder: [
    k('launch', 'Launch task', ['Open', 'In progress', 'Ready']),
    k('event', 'Priority event', ['Idea', 'Planning', 'Confirmed', 'Done']),
  ],
  co_director: [
    k('event', 'Priority event', ['Idea', 'Planning', 'Confirmed', 'Done']),
    k('launch', 'Launch task', ['Open', 'In progress', 'Ready']),
  ],
}

export const kindsFor = hub => [...(KINDS[hub] || []), GENERAL]
export const kindDef = (hub, key) => kindsFor(hub).find(x => x.key === (key || 'general')) || GENERAL
export const lastPhase = def => def.phases[def.phases.length - 1]

// What task status goes with a phase: the first is to do, the last is done, the rest are in progress.
export function statusForPhase(def, phase) {
  const i = def.phases.indexOf(phase)
  if (i <= 0) return 'todo'
  return i >= def.phases.length - 1 ? 'done' : 'in_progress'
}

// A task with no phase yet (older tasks) takes its phase from its status.
export function phaseOf(def, task) {
  if (task.phase && def.phases.includes(task.phase)) return task.phase
  if (task.status === 'done') return lastPhase(def)
  if (task.status === 'in_progress') return def.phases[Math.min(1, def.phases.length - 1)]
  return def.phases[0]
}
