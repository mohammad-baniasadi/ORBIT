export function SectionHeading({
  eyebrow,
  title,
  meta,
  tone = 'primary',
  className = '',
}) {
  return (
    <header className={`section-head ${className}`}>
      <p className={`section-eyebrow section-eyebrow--${tone}`}>
        <span className="section-eyebrow__ring" aria-hidden="true" />
        {eyebrow}
      </p>
      <h2 className="section-title">{title}</h2>
      {meta ? <p className="section-meta">{meta}</p> : null}
    </header>
  )
}
