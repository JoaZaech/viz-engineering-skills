import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

/** A two- or three-word switch with words Dana already uses; one value is always on. */
export function Segmented<T extends string>({ aria, label, value, options, onChange }: {
  aria: string; label?: string; value: T; options: { v: T; label: string }[]; onChange: (v: T) => void
}) {
  return (
    <div className="flex items-center gap-1.5 text-xs text-[#5B6670]">
      {label && <span>{label}</span>}
      <ToggleGroup
        aria-label={aria}
        variant="outline"
        size="sm"
        spacing={0}
        value={[value]}
        onValueChange={(v) => { if (v[0]) onChange(v[0] as T) }}
      >
        {options.map((o) => (
          <ToggleGroupItem key={o.v} value={o.v} className="px-2.5 text-xs aria-pressed:bg-[#1F2933] aria-pressed:text-white aria-pressed:hover:bg-[#1F2933]">
            {o.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  )
}
