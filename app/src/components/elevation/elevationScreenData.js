import { Dumbbell, GraduationCap, LayoutGrid, Megaphone, Wallet } from 'lucide-react-native'

// ─── Filter pills ─────────────────────────────────────────────────────────────
// Round 2: Fitness + Sports + Yoga merged into one "Fitness" category, and
// Creative folded entirely into "Marketing" — real coach roster review left
// only 4 real categories (Fitness, Academic Grinds, Finance, Marketing). The
// previous 2-column tile grid (built for 7 categories) reads oddly with that
// few — an awkward lone tile on its own row, lots of empty card padding for
// not much information. A single horizontal row of filter pills is the
// standard, compact pattern for a handful of categories and reads far less
// awkward at this count, so the grid is retired in favour of it here.
export const FILTERS = [
  { label: 'All Coaches',      filter: 'All',             Icon: LayoutGrid    },
  { label: 'Fitness',          filter: 'Fitness',         Icon: Dumbbell      },
  { label: 'Academic Grinds',  filter: 'Academic Grinds', Icon: GraduationCap },
  { label: 'Finance',          filter: 'Finance',         Icon: Wallet        },
  { label: 'Marketing',        filter: 'Marketing',       Icon: Megaphone     },
]

// ─── Coaches ──────────────────────────────────────────────────────────────────
// Removed: Shauna Rogers, Ethan Henry, Fayed, Stephen McKeown
// Updated: Milan Piroska, Emanuel Tolic, Jayden Reynolds
// Added: Tadgh Darcy, Eitne Jarrett, Kevin (TrainWitKev), Aoife Keogh
//
// Round 2 — Removed: Ali, Eitne Jarrett, Nikola Jurek
// Round 2 — Renamed: Emmanuel Fasanmi -> 500+ with Eman
// Round 2 — Updated: Aoife Keogh (shell -> full)
// Release batch — Removed: all trading coaches and trading content.
// Round 2 — Added: Camila (also a Lifestyle partner), Luana (shell)

export const GROUPS = [
  { label: 'Fitness & Physique',   filters: ['Fitness']                    },
  { label: 'Academic Grinds',       filters: ['Academic Grinds']            },
  { label: 'Finance',               filters: ['Finance']                    },
  { label: 'Marketing & Branding',  filters: ['Marketing']                  },
]

// ─── "Find me a coach" enquiry modal ───────────────────────────────────────────
// Replaces the old mailto: to a personal-style Gmail address — that bypassed
// coach_enquiries (the real queue Operations/Founder already work from for
// every per-coach "Send a Quick Message" on the profile page) and had no
// record a student ever sent it. Writes the same real row instead, under a
// fixed general-enquiry coach_slug since no specific coach is picked yet.
export const GENERAL_ENQUIRY_SLUG = 'general-enquiry'

export const GENERAL_ENQUIRY_NAME = 'Find Me A Coach (general enquiry)'
