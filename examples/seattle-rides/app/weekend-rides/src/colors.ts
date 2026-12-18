// docs/colors.md as constants: charts, chips and legends read these and pick no colour of their own.
export const C = {
  bg: '#FBFBF9', text: '#1F2933', muted: '#6B7280', grid: '#E3E5E8', ctx: '#B8BDC4', hi: '#1F2933',
  good: '#00896A', goodArea: '#7FC4AF',
  riding: '#C98200', ridingArea: '#E8BE6A', off: '#4B5563', offArea: '#9AA3AF',
} as const
export const season = { riding: C.ridingArea, off: C.offArea } as const
