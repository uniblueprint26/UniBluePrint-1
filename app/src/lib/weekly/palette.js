// Colours for Weekly Blueprint blocks and pages, in light and dark.
//
// Built from the app's own colour tokens (constants/theme.js, which has no imports) so the app and
// the website editor preview draw with the same values. A page has a tone:
//   paper  the normal page: light in light mode, navy in dark mode
//   navy   always deep navy with cream text, in both modes
//   issue  the issue colour as the page, with text picked for contrast
// A page with a backdrop (faded collage) draws text over a picture, so its tone follows the veil
// (dark veil: cream text, light veil: navy text).
// Gold is only for money, so nothing here uses it.

import { lightColors, darkColors } from '../../constants/theme.js'
import { accentFill, mixHex, onColor } from '../wrappedClean.js'
import { isHex } from './text.js'
import { paperOf } from './paper.js'

const CREAM = '#F5F0E8'
const NAVY = '#1E3A5F'
const DEEP = '#10213A'

function rgba(hex, a) {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`
}

// A set of ready colours for drawing one page.
export function weeklyPalette(isDark, opts = {}) {
  const { tone = 'paper', accent, over } = opts // over: 'dark' | 'light' when text sits on a picture veil
  const c = isDark ? darkColors : lightColors
  const issue = isHex(accent) ? accent : NAVY

  let kind = tone
  if (over === 'dark') kind = 'navy-over'
  if (over === 'light') kind = 'paper-over'

  if (kind === 'navy' || kind === 'navy-over') {
    return {
      mode: 'dark', bg: kind === 'navy' ? DEEP : 'transparent', ink: CREAM, mute: 'rgba(245,240,232,0.74)', faint: 'rgba(245,240,232,0.5)',
      rule: 'rgba(245,240,232,0.2)', surface: 'rgba(245,240,232,0.09)', surfaceStrong: 'rgba(245,240,232,0.16)',
      buttonBg: CREAM, buttonInk: NAVY, accent: mixHex(issue, 0.35), tint: mixHex(issue, 0.2),
      calloutInfo: 'rgba(245,240,232,0.1)', calloutTip: 'rgba(120,200,160,0.18)', calloutWarn: 'rgba(240,160,120,0.2)',
    }
  }
  if (kind === 'paper-over') {
    return {
      mode: 'light', bg: 'transparent', ink: NAVY, mute: 'rgba(30,58,95,0.78)', faint: 'rgba(30,58,95,0.55)',
      rule: 'rgba(30,58,95,0.22)', surface: 'rgba(255,255,255,0.62)', surfaceStrong: 'rgba(255,255,255,0.8)',
      buttonBg: NAVY, buttonInk: CREAM, accent: mixHex(issue, -0.1), tint: issue,
      calloutInfo: 'rgba(255,255,255,0.65)', calloutTip: 'rgba(200,240,220,0.8)', calloutWarn: 'rgba(255,225,205,0.85)',
    }
  }
  if (kind === 'issue') {
    const bg = accentFill(issue, isDark)
    const ink = onColor(bg)
    const light = ink === '#FFFFFF'
    return {
      mode: light ? 'dark' : 'light', bg, ink, mute: light ? 'rgba(255,255,255,0.82)' : 'rgba(16,33,58,0.8)', faint: light ? 'rgba(255,255,255,0.6)' : 'rgba(16,33,58,0.6)',
      rule: light ? 'rgba(255,255,255,0.28)' : 'rgba(16,33,58,0.25)', surface: light ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.45)',
      surfaceStrong: light ? 'rgba(255,255,255,0.24)' : 'rgba(255,255,255,0.7)',
      buttonBg: light ? CREAM : DEEP, buttonInk: light ? DEEP : CREAM, accent: ink, tint: bg,
      calloutInfo: light ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.5)', calloutTip: light ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.55)', calloutWarn: light ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.55)',
    }
  }
  // paper
  const p = paperOf(isDark)
  return {
    mode: isDark ? 'dark' : 'light', bg: p.bg, ink: p.ink, mute: p.mute, faint: p.faint, kick: p.kick,
    rule: p.rule, surface: p.surface, surfaceStrong: p.sunk, buttonBg: c.accentBg, buttonInk: c.accentFg,
    accent: isDark ? mixHex(issue, 0.45) : issue, tint: issue,
    calloutInfo: isDark ? 'rgba(243,238,226,0.07)' : 'rgba(23,20,15,0.045)', calloutTip: c.successBg, calloutWarn: c.warningBg,
  }
}

export { rgba }
