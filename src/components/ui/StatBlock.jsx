export function StatBlock({ value, unit, label, className = '' }) {
  return (
    <div className={`stat ${className}`}>
      <p className="stat__value">
        <span className="stat__number">{value}</span>
        {unit ? <span className="stat__unit">{unit}</span> : null}
      </p>
      <p className="stat__label">{label}</p>
    </div>
  )
}
