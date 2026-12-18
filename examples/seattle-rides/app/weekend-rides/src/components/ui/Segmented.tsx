export function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-full border border-[#e6e5e1] bg-white p-[3px]">
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}
          className={`rounded-full px-3 py-1.5 text-xs font-medium ${o.value === value ? 'bg-[#1c1c1a] text-white' : 'text-[#6b6b66] hover:bg-[#f1f0ed]'}`}>
          {o.label}
        </button>
      ))}
    </div>
  )
}
