import { useLanguage } from '../i18n/LanguageContext'

export function EmptyState({
  query,
  onReset,
  code = 'SIGNAL · 404',
  title = 'NO WORLD FOUND',
  text = 'Your signal reached empty space.',
  buttonLabel = 'Recalibrate sensors',
}) {
  const { t, fmt } = useLanguage()
  const finalCode = code === 'SIGNAL · 404' ? t('emptyCode') : code
  const finalTitle = title === 'NO WORLD FOUND' ? t('emptyTitle') : title
  const finalText = text === 'Your signal reached empty space.' ? t('emptyText') : text
  const finalButton =
    buttonLabel === 'Recalibrate sensors' ? t('emptyReset') : buttonLabel

  return (
    <div className="empty">
      <span className="empty__orb" aria-hidden="true">
        <i className="empty__sat" />
        <i className="empty__orbit empty__orbit--1" />
        <i className="empty__orbit empty__orbit--2" />
      </span>

      <p className="empty__code">{finalCode}</p>
      <h3 className="empty__title">{finalTitle}</h3>
      <p className="empty__text">
        {finalText}
        {query ? (
          <>
            {' '}
            {fmt(t('emptyNoMatch'), { query })}
          </>
        ) : null}
      </p>

      <button type="button" className="btn btn--ghost" onClick={onReset}>
        {finalButton}
      </button>
    </div>
  )
}