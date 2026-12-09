

export const SITUATIONS = [
  {
    key:      'in_college',
    label:    'In College or University',
    sub:      'Currently enrolled in a third-level programme',
    hasDetails: true,
  },
  {
    key:      'plc',
    label:    'PLC',
    sub:      'Post-Leaving Certificate course',
    hasDetails: true,
  },
  {
    key:      'apprenticeship',
    label:    'Apprenticeship',
    sub:      'SOLAS or ETB registered apprenticeship',
    hasDetails: true,
  },
  {
    key:      'working',
    label:    'Working',
    sub:      'In employment, full-time or part-time',
    hasDetails: false,
  },
  {
    key:      'gap_year',
    label:    'Gap Year',
    sub:      'Between study or planning your next move',
    hasDetails: false,
  },
  {
    key:      'recent_grad',
    label:    'Recent Graduate',
    sub:      'Finished your degree in the last two years',
    hasDetails: false,
  },
  {
    key:      'prospective',
    label:    'Prospective Student',
    sub:      'Applying through CAO or researching options',
    hasDetails: false,
  },
  {
    key:      'other',
    label:    'Other',
    sub:      'Something else',
    hasDetails: false,
  },
]

// Who are you, in three groups (the founder's onboarding look).
export const SITUATION_GROUPS = [
  { title: 'Studying', keys: ['in_college', 'plc', 'prospective'] },
  { title: 'Working and training', keys: ['apprenticeship', 'working'] },
  { title: 'In between', keys: ['gap_year', 'recent_grad', 'other'] },
]

// Step 3 availability selector uses the shared STATUS_OPTIONS (see
// constants/directory.js) — the same "what are you open to" concept the
// Directory Profile settings screen edits later, backed by profiles.statuses.

// ── Visibility options for step 3 (Directory discoverability) ───────────────
// Decided once at sign-up, same pattern as mainstream social apps' public/
// private account toggle — not a separate per-field consent flow. Backed by
// profiles.discoverable (see 20261012110000_directory_discovery.sql), which
// defaults to true (public) at the database level too. Changeable later
// from Profile > Directory Profile (see constants/directory.js'
// VISIBILITY_OPTIONS, shared with that settings screen).

// ── Step progress dots ────────────────────────────────────────────────────────

