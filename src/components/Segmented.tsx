export function Segmented<T extends string>({ value, options, onChange }: {
  value: T; options: { id: T; label: string }[]; onChange: (v: T) => void;
}) {
  const idx = Math.max(0, options.findIndex((o) => o.id === value));
  return (
    <div className="relative grid rounded-xl bg-stone-200/70 p-1" style={{ gridTemplateColumns: `repeat(${options.length},1fr)` }}>
      <span className="seg-pill absolute inset-y-1 rounded-lg bg-white shadow-sm"
        style={{ width: `calc(${100 / options.length}% - 4px)`, left: 2, transform: `translateX(calc(${idx} * (100% + 4px)))` }} />
      {options.map((o) => (
        <button key={o.id} onClick={() => onChange(o.id)}
          className={`relative z-10 py-2 text-sm font-medium press ${value === o.id ? "text-stone-900" : "text-stone-500"}`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
