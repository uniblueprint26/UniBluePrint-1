// The paper of the Weekly Blueprint: warm cream in light mode, deep navy in dark mode, as in the
// approved magazine mockup. Used by the reader so every inside page sits on the same paper.

export const PAPER = {
  light: {
    bg: '#FAF5EC', ink: '#17140F', mute: '#5C5649', faint: '#7A7466', rule: 'rgba(23,20,15,0.16)',
    surface: '#FFFDF8', sunk: '#F1EADB', kick: '#9E3A52',
  },
  dark: {
    bg: '#1B2F4F', ink: '#F3EEE2', mute: '#B4BFD2', faint: '#94A3BC', rule: 'rgba(243,238,226,0.16)',
    surface: '#243C61', sunk: '#16263F', kick: '#E58AA0',
  },
}

export const paperOf = isDark => (isDark ? PAPER.dark : PAPER.light)

// The app's colour tokens with the paper laid over them, for pages that read colours from the theme.
export function paperColors(base, isDark) {
  const p = paperOf(isDark)
  return {
    ...base,
    background: p.bg, surface: p.surface, surfaceSunk: p.sunk,
    textPrimary: p.ink, textSecondary: p.mute, textTertiary: p.faint, muted: p.mute, light: p.faint,
    border: p.rule, cream: p.bg,
  }
}
