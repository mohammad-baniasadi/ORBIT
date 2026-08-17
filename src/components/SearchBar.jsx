import { useLanguage } from '../i18n/LanguageContext'

export function SearchBar({ value, onChange }) {
  const { t } = useLanguage()
  return (
    <label className="search">
      <span className="search__icon" aria-hidden="true">
        ⌕
      </span>
      <span className="visually-hidden">{t('searchLabel')}</span>
      <input
        className="search__input"
        type="search"
        placeholder={t('searchPlaceholder')}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {value ? (
        <button
          type="button"
          className="search__clear"
          onClick={() => onChange('')}
          aria-label={t('searchClear')}
        >
          ✕
        </button>
      ) : (
        <kbd className="search__kbd">{t('searchFind')}</kbd>
      )}
    </label>
  )
}