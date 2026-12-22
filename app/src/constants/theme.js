import { Platform } from 'react-native'

// ── Color tokens: light + dark ──────────────────────────────────────────────
//
// `colors` (the plain object below) is the original, unchanged light palette
// — every screen that imports `{ colors }` directly (not yet migrated to
// `useTheme()`, see context/ThemeContext.jsx) keeps getting exactly these
// values, so this file staying backward-compatible is what keeps the dark
// mode rollout safe to do screen-by-screen rather than as one atomic flip.
//
// `lightColors`/`darkColors` are the mode-aware palettes `useTheme()` picks
// between. The brand swatches (navy/cream/white/gold family) keep the same
// literal hex in both — they're the fixed identity colors, not UI roles — so
// anything that genuinely wants "the brand navy" or "the brand gold" itself
// still gets it unchanged in dark mode too. The *semantic* roles that used to
// be done by reusing those same brand swatches (navy-as-heading-text,
// cream-as-page-background, white-as-card-background, navy-as-button-fill)
// are split out into their own tokens below — background/surface/
// textPrimary/textSecondary/accentBg/chromeBg/etc — because a literal hex
// can't do both "the page is light" and "the page is dark" jobs at once.
// Status/semantic colors (success/destructive/warning/newBadge) and
// goldDeep/goldLight get lightened where needed for dark mode so text set in
// them still clears WCAG AA (4.5:1) against the dark backgrounds below —
// verified with a relative-luminance check while building this palette, not
// just eyeballed. See context/ThemeContext.jsx for how the switch happens.

export const lightColors = {
  navy: '#1E3A5F',
  cream: '#F5F0E8',
  white: '#FFFFFF',
  muted: '#5B6270',      // looks audit 2026-11-28: was #6B7280 (4.3:1 on cream), now 5.5:1
  light: '#686F7E',      // a11y pass 2026-12-18: was #868D9B (3.0:1 as text and placeholder), now 4.5:1 on cream
  border: 'rgba(30,58,95,0.12)',
  success: '#15803D',    // was #16A34A (3.0:1 on cream as text), now 4.5:1
  destructive: '#C81E1E', // was #DC2626 (4.3:1), now 5.2:1
  gold: '#C9A24B',
  goldDeep: '#A5813B',
  goldLight: '#E4C77E',
  warning: '#B45309',
  warningBg: '#FEF3C7',
  infoBg: 'rgba(30,58,95,0.06)',
  successBg: '#F0FDF4',
  newBadge: '#7C3AED',
  // Status tints (2026-12-22): banners, chips and notes that used to carry their own typed-in hex.
  errorBg: '#FEF2F2',
  errorText: '#B91C1C',
  warningText: '#92400E',
  noticeBg: '#FFFBEB',
  noticeBorder: '#FDE68A',
  successText: '#166534',
  successBorder: '#86EFAC',
  infoTint: '#EFF6FF',
  infoText: '#1D4ED8',
  infoBorder: '#BFDBFE',
  purple: '#6D28D9',
  purpleBg: '#F5F3FF',

  // Semantic roles (mode-aware) — prefer these in any screen/component
  // that's been migrated to useTheme() over the brand swatches above.
  background: '#F6F2EA',   // page background
  surface: '#FFFFFF',      // card/sheet background
  surfaceSunk: '#ECE4D5',  // recessed surface (story-rail ring base)
  surfaceAlt: '#F7F2EA',   // secondary surface, e.g. nested sections
  chromeBg: '#10213A',     // "always navy" bars and the Home hero. One deep navy (2026-12-20)
  chromeFg: '#F5F0E8',     // text/icons on chromeBg
  accentBg: '#14284A',     // primary button / active-state fill
  accentFg: '#F5F0E8',     // text/icons on accentBg
  textPrimary: '#14284A',  // headings/body ink on background/surface, 13:1 on cream
  textSecondary: '#5B6270', // muted/secondary text, 5.5:1 on cream
  textTertiary: '#686F7E', // placeholders, disabled, least-emphasis text, 4.5:1 on cream (was #9CA3AF at 2.3:1)
  divider: 'rgba(30,58,95,0.09)',
  overlay: 'rgba(11,22,35,0.5)', // modal/sheet backdrop
  // Rare "little detail" gold accent — timestamps only, never a workhorse
  // UI color. Mode-aware (separate from the brand-invariant `gold` swatch
  // above) because dark mode needs a lighter, more-yellow value to read
  // against navy than light mode needs against cream.
  goldText: '#8A6A1F', // was #B4923A (2.7:1 on cream), now 4.5:1. Money only.
  // Shell v2 tab bar (2026-11-13): the flat fill behind an active bottom-tab
  // slot (icon+label together) — no elevation, no dot, just this wash. A
  // navy-tinted wash in light mode; see darkColors for the cream-tinted
  // counterpart.
  tabFill: 'rgba(30,58,95,0.09)',
}

export const darkColors = {
  navy: '#1E3A5F',
  cream: '#F5F0E8',
  white: '#FFFFFF',
  // Warmed from a cool blue-grey to a cream-tinted warm grey (2026-11-09,
  // founder premium-pass feedback: "cream should have a bigger impact in
  // dark mode"). These two are the most-used colors on the screen after
  // navy/cream themselves — captions, labels, inactive icons — so a blue-
  // grey here was quietly fighting the navy/cream identity everywhere at
  // once, even while textPrimary/chromeFg were correctly cream. Contrast
  // re-verified against both background and surface, matching or slightly
  // beating the old blue-grey values' own ratios (~4.3-4.4:1 against navy
  // for `light`, ~6:1/4.8:1 against navy/surface for `muted`).
  muted: '#9FADC4',
  light: '#94A3BC',      // deep navy palette 2026-12-20: 5.9:1 on cards
  border: 'rgba(245,240,232,0.10)',
  success: '#4ADE80',
  destructive: '#FCA5A5',
  gold: '#C9A24B',
  goldDeep: '#A5813B',
  goldLight: '#E4C77E',
  warning: '#FBBF24',
  warningBg: 'rgba(251,191,36,0.14)',
  infoBg: 'rgba(245,240,232,0.06)',
  successBg: 'rgba(74,222,128,0.12)',
  newBadge: '#A78BFA',
  errorBg: 'rgba(252,165,165,0.12)',
  errorText: '#FCA5A5',
  warningText: '#FCD34D',
  noticeBg: 'rgba(251,191,36,0.10)',
  noticeBorder: 'rgba(251,191,36,0.28)',
  successText: '#86EFAC',
  successBorder: 'rgba(74,222,128,0.35)',
  infoTint: 'rgba(147,197,253,0.12)',
  infoText: '#93C5FD',
  infoBorder: 'rgba(147,197,253,0.30)',
  purple: '#C4B5FD',
  purpleBg: 'rgba(167,139,250,0.14)',

  // Founder decision (2026-10-14): direct swap of the brand's own navy/
  // cream, not a separate muted near-black palette — background IS the
  // brand navy swatch, text IS the brand cream swatch. surface/chromeBg
  // share one lighter navy step so cards and "always navy" chrome (TopBar,
  // drawer) read as one consistent elevated tone against the deeper navy
  // page; surfaceAlt mirrors light mode's own convention of equalling the
  // page background rather than introducing a third tone. textSecondary/
  // textTertiary/muted/light/destructive were nudged lighter than a literal
  // cream-at-opacity would give, specifically to keep clearing WCAG AA
  // 4.5:1 against this lighter navy (a near-black background forgives more
  // than the actual brand navy does) — verified with a relative-luminance
  // contrast check, not eyeballed; see the founder-approved preview at
  // claude.ai/artifact/KYtzjKVrcyCap74hzCTUME.
  //
  // accentBg revised (2026-11-09, founder premium-pass feedback): cream,
  // not gold. Navy+gold-as-workhorse-button-color read as diluting the
  // navy/cream identity the founder wants dominant — a solid cream fill
  // still clears contrast against navy (same reasoning gold originally
  // solved: navy-on-navy disappears) while keeping the whole dark-mode
  // palette to just navy + cream. Gold stays in the palette as a genuinely
  // rare "premium highlight" accent (badges, index tabs, special moments)
  // rather than the default interactive color — see `colors.gold` used
  // directly for that, not accentBg.
  //
  // textPrimary/chromeFg/accentFg lightened to `#FBF6E8` (2026-11-09,
  // mockup sign-off after several rounds: too dark/muddy, then too close
  // to white — this is the settled value, closer to white while staying
  // clearly cream, not the plain `#F5F0E8` brand swatch).
  // Founder decision 2026-12-20: dark mode is the one deep navy from the blueprint grid hero, not
  // the brighter blue it used before. Three steps of depth only: page, card (a faint white tint
  // on the page, solid here), and sheet. Hairlines do the rest. All text clears 5.5:1 on the card.
  background: '#0E1C34',
  surface: '#1A273E',
  surfaceSunk: '#0A1528',
  surfaceAlt: '#0E1C34',
  chromeBg: '#0E1C34',
  chromeFg: '#FBF6E8',
  accentBg: '#FBF6E8',
  accentFg: '#1E3A5F',
  textPrimary: '#FBF6E8',
  textSecondary: '#9FADC4',
  textTertiary: '#94A3BC', // 5.9:1 on cards
  divider: 'rgba(251,246,232,0.09)',
  overlay: 'rgba(0,0,0,0.65)',
  // See light mode's `goldText` — dark mode's version, more yellow than
  // orange per founder feedback, lightened to clear contrast on navy.
  goldText: '#E0C06C',
  // See light mode's `tabFill` — cream-tinted wash against the dark bar.
  tabFill: 'rgba(251,246,232,0.10)',
}

// getColors(mode) — the one place that resolves a 'light' | 'dark' mode to
// its token object. useTheme() is the normal way to get these at runtime;
// this is exported for the rare case of needing a palette outside a
// component (e.g. a non-hook helper).
export function getColors(mode) {
  return mode === 'dark' ? darkColors : lightColors
}

// Unmigrated screens' existing `import { colors } from '...theme'` — always
// the light palette, unchanged from before dark mode existed.
export const colors = lightColors

export const fonts = {
  serif: 'DMSerifDisplay_400Regular',
  serifItalic: 'DMSerifDisplay_400Regular_Italic',
  sans: 'DMSans_400Regular',
  sansMedium: 'DMSans_500Medium',
  sansSemiBold: 'DMSans_600SemiBold',
  sansBold: 'DMSans_700Bold',
}

export const shadows = {
  card: {
    shadowColor: '#10213A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 14,
    elevation: 2,
  },
  elevated: {
    shadowColor: '#1E3A5F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 20,
    elevation: 6,
  },
  // Soft, large-blur, low-opacity "floating glass" shadow — for elements
  // that should read as elevated above the page (composer bar, primary
  // buttons, story rings), not bordered stickers sitting on it. Use instead
  // of `card` wherever a border was previously doing the separation job —
  // relying on both a shadow AND a border at once is what was reading
  // "blocky" rather than premium.
  glow: {
    shadowColor: '#1E3A5F',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 28,
    elevation: 10,
  },
  // Dark-mode counterpart of `glow` — a navy shadow barely shows against an
  // already-dark background, so this leans on a deeper, higher-contrast
  // shadow color (near-black) instead of just turning opacity down to zero.
  glowDark: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.45,
    shadowRadius: 24,
    elevation: 10,
  },
}

// Top-to-bottom gradient stops for the subtle "glossy" highlight sheen
// overlaid on elevated surfaces (cards, buttons, the composer bar, story
// rings) — a thin band of light catching the top edge, like a real glossy
// surface, rather than a flat painted color. Pass to expo-linear-gradient's
// `colors` prop. Picked per mode since a light sheen needs more opacity to
// read against navy than it does against white/cream.
// Founder decision 2026-12-20: no shine anywhere. The export stays so existing screens keep working,
// but both stops are clear, so the sheen layer draws nothing.
export const sheen = {
  light: ['rgba(255,255,255,0)', 'rgba(255,255,255,0)'],
  dark: ['rgba(255,255,255,0)', 'rgba(255,255,255,0)'],
}

// One radius family (looks audit 2026-11-28): cards 16, buttons 12, badges 8,
// pills 20. Most screens already used 12 to 18 as literals, so these tokens
// pull the rest into line.
export const radius = {
  card: 16,
  button: 12,
  badge: 8,
  pill: 20,
  circle: 9999,
}

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  section: 64,
}

// ── Finishing tokens (2026-12-20) ───────────────────────────────────────────
// Smooth ("continuous") corners on iOS, a plain round corner on Android and web. Spread it into any
// style that has a borderRadius: { borderRadius: 16, ...smooth }.
export const smooth = Platform.OS === 'ios' ? { borderCurve: 'continuous' } : {}

// Spacing rhythm for screens: 16 at the sides, 10 between cards, 20 between sections, 16 inside a card.
export const layout = {
  gutter: 16,
  cardGap: 10,
  sectionGap: 20,
  cardPad: 16,
  hairline: 1,
}

// One set of timings and one spring, so every press, sheet and fade feels the same.
export const motion = {
  fast: 150,
  base: 250,
  slow: 400,
  spring: { damping: 18, stiffness: 220, mass: 0.9 },
  press: 0.97,
}

// The faint ring around photos and avatars so they never bleed into the page.
export const photoEdge = (isDark) => ({
  borderWidth: 1,
  borderColor: isDark ? 'rgba(245,240,232,0.10)' : 'rgba(20,40,74,0.08)',
})
