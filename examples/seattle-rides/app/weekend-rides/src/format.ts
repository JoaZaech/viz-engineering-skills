import { format, utcFormat } from 'd3'
export const pct = (v: number) => Math.round(v * 100) + '%'
const num = format(',')
export const plural = (n: number, w: string) => num(n) + ' ' + w + (n === 1 ? '' : 's')
export const fmtDay = (iso: string) => utcFormat('%A %-d %B %Y')(new Date(iso + 'T00:00:00Z'))
export const fmtShort = (iso: string) => utcFormat('%-d %b %Y')(new Date(iso + 'T00:00:00Z'))
export const list = (a: string[]) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1])
