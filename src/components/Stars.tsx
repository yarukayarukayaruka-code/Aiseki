export function Stars({ value, onChange, label }: { value: number | null; onChange: (n: number | null) => void; label: string }) {
  return (
    <div className="field">
      <span>{label}</span>
      <div className="stars" role="radiogroup" aria-label={label}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button type="button" key={n} role="radio" aria-checked={value === n} className={value !== null && n <= value ? 'on' : ''} onClick={() => onChange(value === n ? null : n)}>{n}</button>
        ))}
      </div>
    </div>
  )
}
