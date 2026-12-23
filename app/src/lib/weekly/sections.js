// One colour for each section of an issue, in light and dark. Used for the section label, the
// kicker, the raised initial and the coloured progress bar, so the reader always knows which part of
// the book they are in. Gold is only for money, so none of these are gold.

const PAIRS = [
  ['#9E3A52', '#E58AA0'], // crimson
  ['#2F7D57', '#6FD0A0'], // green
  ['#C8643C', '#F0A07A'], // orange
  ['#3F6EA8', '#8DB6EC'], // blue
  ['#7B5CA8', '#B9A0E6'], // purple
  ['#2E8A8A', '#7AD0D0'], // teal
  ['#8A5A2B', '#D9A878'], // brown
  ['#4B55A8', '#9AA3EE'], // indigo
  ['#A8447F', '#F09AC8'], // magenta
  ['#6B7F2E', '#B9D07A'], // olive
  ['#4F6D8F', '#A9C2DE'], // slate
  ['#6E3A6E', '#D6A0D6'], // plum
  ['#C0504D', '#F0A09D'], // coral
  ['#2B6B8A', '#86C4E0'], // sea
]

// no is the section number from 1.
export function sectionColour(no, isDark) {
  const p = PAIRS[((Math.max(1, no) - 1) % PAIRS.length + PAIRS.length) % PAIRS.length]
  return isDark ? p[1] : p[0]
}
