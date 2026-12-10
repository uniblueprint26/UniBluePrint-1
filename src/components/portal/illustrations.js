// Flat tonal illustrations for each team hero. They use three tones of white so they sit on any team colour:
// --ill (solid), --ill2 (half), --ill3 (faint). Static, trusted markup.
const P = (inner) => `<svg viewBox="0 0 200 150" width="200" height="150" fill="none" aria-hidden="true">${inner}</svg>`
const A = 'fill="var(--ill)"', B = 'fill="var(--ill2)"', C = 'fill="var(--ill3)"'
const sA = 'stroke="var(--ill)"', sB = 'stroke="var(--ill2)"'

export const ILLUSTRATIONS = {
  // People joined up: a small network with a paper plane.
  outreach: P(`<circle cx="100" cy="150" r="70" ${C}/>
    <path d="M60 62 Q80 22 92 36" ${sB} stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/><path d="M140 62 Q120 22 108 36" ${sB} stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/>
    <circle cx="100" cy="58" r="15" ${A}/><path d="M72 118c0-19 12-31 28-31s28 12 28 31z" ${A}/>
    <circle cx="42" cy="84" r="11" ${B}/><path d="M22 126c0-13 9-22 20-22s20 9 20 22z" ${B}/>
    <circle cx="158" cy="84" r="11" ${B}/><path d="M138 126c0-13 9-22 20-22s20 9 20 22z" ${B}/>
    <path d="M150 22l32 11-32 11 7-11z" ${A}/><path d="M150 22l7 11-3 9z" ${B}/>`),
  // Megaphone with sound and sparkles.
  marketing: P(`<circle cx="100" cy="150" r="70" ${C}/>
    <path d="M44 66l78-30v84L44 90z" ${A}/><rect x="28" y="62" width="22" height="32" rx="6" ${B}/><path d="M56 94l9 34h16l-9-31z" ${B}/>
    <path d="M136 62q16 14 0 28" ${sA} stroke-width="6" stroke-linecap="round"/><path d="M152 46q28 29 0 60" ${sB} stroke-width="6" stroke-linecap="round"/>
    <path d="M170 24l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" ${A}/><path d="M26 30l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" ${B}/>`),
  // Coins and rising bars.
  finance: P(`<circle cx="100" cy="150" r="70" ${C}/>
    <rect x="124" y="84" width="16" height="42" rx="4" ${B}/><rect x="146" y="62" width="16" height="64" rx="4" ${B}/><rect x="168" y="38" width="16" height="88" rx="4" ${A}/>
    <path d="M118 60l22-18 18 10 24-26" ${sA} stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <ellipse cx="62" cy="112" rx="36" ry="11" ${B}/><rect x="26" y="92" width="72" height="20" ${B}/><ellipse cx="62" cy="92" rx="36" ry="11" ${A}/>
    <ellipse cx="62" cy="72" rx="30" ry="9" ${B}/><rect x="32" y="56" width="60" height="16" ${B}/><ellipse cx="62" cy="56" rx="30" ry="9" ${A}/>
    <path d="M70 52a8 8 0 1 0 0 8M52 54h14M52 58h14" stroke="var(--ill3)" stroke-width="2.5" stroke-linecap="round"/>`),
  // Laptop with code and a gear.
  tech: P(`<circle cx="100" cy="150" r="70" ${C}/>
    <rect x="40" y="34" width="112" height="76" rx="9" ${A}/><rect x="48" y="42" width="96" height="60" rx="4" fill="var(--ill3)"/>
    <path d="M82 62l-15 13 15 13M110 62l15 13-15 13M101 58l-10 36" stroke="var(--ill)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M24 114h148l-9 14H33z" ${B}/>
    <circle cx="170" cy="34" r="15" ${sB} stroke-width="7" stroke-dasharray="7 5"/><circle cx="170" cy="34" r="5" ${B}/>
    <circle cx="26" cy="46" r="7" ${B}/>`),
  // Balance scales.
  legal: P(`<circle cx="100" cy="150" r="70" ${C}/>
    <rect x="95" y="34" width="10" height="76" rx="4" ${A}/><rect x="68" y="108" width="64" height="10" rx="5" ${A}/><circle cx="100" cy="30" r="9" ${A}/>
    <path d="M40 52H160" ${sA} stroke-width="6" stroke-linecap="round"/>
    <path d="M42 54l-16 38M42 54l16 38M158 54l-16 38M158 54l16 38" ${sB} stroke-width="3" stroke-linecap="round"/>
    <path d="M22 92a20 15 0 0 0 40 0z" ${B}/><path d="M138 92a20 15 0 0 0 40 0z" ${B}/>
    <rect x="150" y="14" width="26" height="32" rx="4" ${B}/><path d="M156 24h14M156 30h14M156 36h8" ${sA} stroke-width="3" stroke-linecap="round"/>`),
  // Ticket with a tick (support).
  operations: P(`<circle cx="100" cy="150" r="70" ${C}/>
    <path d="M36 52h128a8 8 0 0 1 0 16v24a8 8 0 0 1 0 16H36a8 8 0 0 1 0-16V68a8 8 0 0 1 0-16z" ${A} transform="rotate(-6 100 80)"/>
    <path d="M100 56v52" stroke="var(--ill3)" stroke-width="3" stroke-dasharray="4 5" transform="rotate(-6 100 80)"/>
    <path d="M122 82l9 9 18-20" ${sB} stroke-width="6" stroke-linecap="round" stroke-linejoin="round" transform="rotate(-6 100 80)"/>
    <circle cx="170" cy="30" r="11" ${B}/><circle cx="30" cy="118" r="8" ${B}/>`),
  handler: P(`<circle cx="100" cy="150" r="70" ${C}/>
    <path d="M36 52h128a8 8 0 0 1 0 16v24a8 8 0 0 1 0 16H36a8 8 0 0 1 0-16V68a8 8 0 0 1 0-16z" ${A} transform="rotate(6 100 80)"/>
    <path d="M100 56v52" stroke="var(--ill3)" stroke-width="3" stroke-dasharray="4 5" transform="rotate(6 100 80)"/>
    <path d="M50 82l9 9 18-20" ${sB} stroke-width="6" stroke-linecap="round" stroke-linejoin="round" transform="rotate(6 100 80)"/>
    <circle cx="30" cy="30" r="11" ${B}/><circle cx="172" cy="118" r="8" ${B}/>`),
  // A flag on a hill.
  founder: P(`<circle cx="100" cy="150" r="70" ${C}/><circle cx="150" cy="40" r="16" ${B}/>
    <path d="M0 128Q60 70 110 104T200 90V150H0z" ${B}/><path d="M0 140Q70 96 120 122T200 112V150H0z" ${A}/>
    <rect x="92" y="38" width="5" height="70" rx="2" ${A}/><path d="M97 40h42l-10 14 10 14H97z" ${A}/>`),
  // Layers.
  co_director: P(`<circle cx="100" cy="150" r="70" ${C}/>
    <path d="M100 96l62-26-62-26-62 26z" ${B}/><path d="M38 84l62 26 62-26" ${sB} stroke-width="6" stroke-linejoin="round"/><path d="M38 100l62 26 62-26" ${sA} stroke-width="6" stroke-linejoin="round"/>
    <path d="M100 96l62-26-62-26-62 26z" ${A} transform="translate(0 -14)"/><circle cx="168" cy="30" r="10" ${B}/>`),
}
