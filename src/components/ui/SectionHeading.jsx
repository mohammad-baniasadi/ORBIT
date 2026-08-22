export function SectionHeading({
  as,
  eyebrow,
  title,
  meta,
  tone = 'primary',
  className = '',
}) {
  const TitleTag = as || 'h2'
  return (
    <header className={`section-head ${className}`}>
      <p className={`section-eyebrow section-eyebrow--${tone}`}>
        <span className="section-eyebrow__ring" aria-hidden="true" />
        {eyebrow}
      </p>
      <TitleTag className="section-title">{title}</TitleTag>
      {meta ? <p className="section-meta">{meta}</p> : null}
    </header>
  )
}
