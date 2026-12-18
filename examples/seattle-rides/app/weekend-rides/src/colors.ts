// docs/colors.md as constants. Charts, chips and legends read this file; nothing else holds a colour.
// Area hex = big fills (always with a 1.5 px outline in the main hex); main hex = dots, thin lines, text.
export const C = {
  good: { main: '#2E9E6B', area: '#7CC9A4' }, // good riding day, "next week good", "Sunday good"
  rain: { main: '#1D4F91', area: '#7FA6D6' }, // rained out / cancelled day
  neutral: { main: '#6B7480', area: '#DDE1E6' }, // not good, other, grey context
} as const

export const R = {
  ink: '#1F2933', // axes, text, the selection outline (highlight role)
  muted: '#5B6670', // n counts, captions
  grid: '#E5E8EC',
  ref: '#6B7480', // reference lines (dashed 4 3), the all-seasons ghost
  bg: '#FFFFFF',
} as const
