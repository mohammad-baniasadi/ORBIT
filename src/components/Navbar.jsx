import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { BackgroundMusicPlayer } from './BackgroundMusicPlayer'
import { LanguageSwitcher } from './LanguageSwitcher'
import { useLanguage } from '../i18n/LanguageContext'

export function Navbar({ favoriteCount }) {
  const [open, setOpen] = useState(false)
  const { t } = useLanguage()

  const LINKS = [
    { to: '/', label: t('home'), end: true },
    { to: '/explore', label: t('explore') },
    { to: '/moons', label: t('moons') },
    { to: '/missions', label: t('missions') },
    { to: '/timeline', label: t('timeline') },
    { to: '/learn', label: t('learn') },
    { to: '/compare', label: t('compare') },
    { to: '/about', label: t('about') },
  ]

  const close = () => setOpen(false)

  return (
    <header className="nav">
      <div className="nav__inner container">
        <Link to="/" className="nav__brand" onClick={close}>
          <span className="nav__mark" aria-hidden="true">
            <i />
            <i />
          </span>
          <span className="nav__word">ORBIT</span>
        </Link>

        <nav className={`nav__links ${open ? 'is-open' : ''}`} aria-label="Primary">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className="nav__link"
              onClick={close}
            >
              {link.label}
            </NavLink>
          ))}
          <NavLink
            to="/favorites"
            className="nav__link nav__link--mobile-fav"
            onClick={close}
          >
            {t('saved')} ({favoriteCount})
          </NavLink>
        </nav>

        <LanguageSwitcher />

        <NavLink
          to="/favorites"
          className="nav__fav"
          aria-label={`${t('saved')}: ${favoriteCount}`}
        >
          <span className="nav__fav-icon" aria-hidden="true">
            ♥
          </span>
          <span className="nav__fav-count">{favoriteCount}</span>
        </NavLink>

        <BackgroundMusicPlayer />

        <button
          type="button"
          className={`nav__burger ${open ? 'is-open' : ''}`}
          aria-label={open ? t('navClose') : t('navOpen')}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          <i />
          <i />
        </button>
      </div>
    </header>
  )
}