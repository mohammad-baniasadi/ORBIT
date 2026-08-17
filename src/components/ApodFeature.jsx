import { useEffect, useState } from 'react'
import { fetchApod } from '../services/nasaApi'
import { Tag } from './ui/Tag'
import { useLanguage } from '../i18n/LanguageContext'

export function ApodFeature({ className = '' }) {
  const [state, setState] = useState({ status: 'loading', apod: null })
  const [reloadKey, setReloadKey] = useState(0)
  const { t, fmt, formatDay } = useLanguage()

  useEffect(() => {
    let cancelled = false
    setState({ status: 'loading', apod: null })

    fetchApod().then((apod) => {
      if (cancelled) return
      setState({ status: 'ready', apod })
    })

    return () => {
      cancelled = true
    }
  }, [reloadKey])

  const retry = () => setReloadKey((key) => key + 1)

  return (
    <article className={`apod ${className}`} aria-busy={state.status === 'loading'}>
      <header className="apod__head">
        <Tag tone="soft">NASA · APOD</Tag>
        {state.apod?.demo && <Tag tone="accent">demo feed</Tag>}
        <span className="apod__mode mono">
          {state.apod?.demo ? 'DEMO MODE' : 'LIVE FEED'}
        </span>
      </header>

      {state.status === 'loading' && (
        <div className="apod__skeleton" aria-hidden="true">
          <span className="apod__skeleton-img" />
          <span className="apod__skeleton-line apod__skeleton-line--title" />
          <span className="apod__skeleton-line" />
          <span className="apod__skeleton-line apod__skeleton-line--short" />
        </div>
      )}

      {state.status === 'ready' && state.apod && (
        <>
          <figure className="apod__media">
            <img
              src={state.apod.url}
              alt={state.apod.title}
              width="1200"
              height="630"
              loading="lazy"
              onError={(event) => {
                event.currentTarget.src = '/images/apod-demo.svg'
              }}
            />
            <figcaption className="apod__date mono">
              {formatDay(state.apod.date)}
            </figcaption>
          </figure>
          <div className="apod__body">
            <h3 className="apod__title">{state.apod.title}</h3>
            <p className="apod__text">{state.apod.explanation}</p>
            {state.apod.copyright && (
              <p className="apod__credit mono">
                Image credit: {state.apod.copyright}
              </p>
            )}
          </div>
        </>
      )}
    </article>
  )
}