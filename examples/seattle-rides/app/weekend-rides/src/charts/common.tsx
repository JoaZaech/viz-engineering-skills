import type { ReactNode } from 'react'
import { C, R } from '@/colors'

/** SVG text with the project's ink; every size is >= 12. */
export function T({ x, y, children, size = 12, w = 400, fill = R.ink, anchor = 'start', base = 'alphabetic', halo, events = true }: {
  x: number; y: number; children: ReactNode; size?: number; w?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'
  base?: 'alphabetic' | 'middle' | 'hanging'; halo?: boolean; events?: boolean
}) {
  return (
    <text x={x} y={y} fontSize={Math.max(12, size)} fontWeight={w} fill={fill} textAnchor={anchor} dominantBaseline={base}
      stroke={halo ? '#fff' : undefined} strokeWidth={halo ? 4 : undefined} strokeLinejoin="round" paintOrder={halo ? 'stroke' : undefined}
      style={{ userSelect: 'none', pointerEvents: events ? undefined : 'none' }}>
      {children}
    </text>
  )
}

/** The missing / thin-evidence hatch: white with 45-degree lines (docs/colors.md fixed roles). */
export function Hatch({ id, stroke = C.neutral.main, size = 6 }: { id: string; stroke?: string; size?: number }) {
  return (
    <pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width={size} height={size} fill="#fff" />
      <line x1={0} y1={0} x2={0} y2={size} stroke={stroke} strokeWidth={2} />
    </pattern>
  )
}

/** A horizontal gridline with its label; the zero line is ink. */
export function YTick({ x0, x1, y, label, color = R.muted, bold }: { x0: number; x1: number; y: number; label: string; color?: string; bold?: boolean; zero?: boolean }) {
  return (
    <g>
      <line x1={x0} x2={x1} y1={y} y2={y} stroke={R.grid} />
      <T x={x0 - 7} y={y} anchor="end" base="middle" fill={color} w={bold ? 600 : 400}>{label}</T>
    </g>
  )
}
