import { useEffect, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { BackgroundMusicPlayer } from './BackgroundMusicPlayer'
import { LanguageSwitcher } from './LanguageSwitcher'
import { useLanguage } from '../i18n/LanguageContext'

export function Navbar({ favoriteCount }) {
  const [open, setOpen] = useState(false)
  const [langOpen, setLangOpen] = useState(false)
  const { t } = useLanguage()
  const burgerRef = useRef(null)
  const menuRef = useRef(null)

  const NAV_SETS = [
    [
      { to: '/explore', label: t('explore') },
      { to: '/moons', label: t('moons') },
      { to: '/missions', label: t('missions') },
    ],
    [
      { to: '/learn', label: t('learn') },
      { to: '/timeline', label: t('timeline') },
      { to: '/compare', label: t('compare') },
      { to: '/about', label: t('about') },
    ],
  ]

  const close = () => setOpen(false)

  const closeAndRestoreFocus = () => {
    setOpen(false)
    requestAnimationFrame(() => burgerRef.current?.focus())
  }

  useEffect(() => {
    if (!open && !langOpen) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
        setLangOpen(false)
        requestAnimationFrame(() => burgerRef.current?.focus())
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKey)
    }
  }, [open, langOpen])

  useEffect(() => {
    if (!open) return undefined
    const onDown = (event) => {
      if (event.target.closest?.('.nav__burger')) return
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        closeAndRestoreFocus()
      }
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [open])

  useEffect(() => {
    if (open) {
      const isMobile = window.matchMedia('(max-width: 1150px)').matches
      if (isMobile) menuRef.current?.querySelector('a')?.focus()
    }
  }, [open])

  const handleBurgerClick = () => {
    setOpen((prev) => {
      if (prev) requestAnimationFrame(() => burgerRef.current?.focus())
      return !prev
    })
    if (!open) setLangOpen(false)
  }

  const handleLangChange = (value) => {
    setLangOpen(value)
    if (value) setOpen(false)
  }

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

        <nav
          ref={menuRef}
          id="primary-nav"
          className={`nav__links ${open ? 'is-open' : ''}`}
          aria-label="Primary"
          onClick={closeAndRestoreFocus}
        >
          {NAV_SETS.map((set, setIndex) => (
            <div className="nav__set" key={setIndex}>
              {setIndex > 0 && <span className="nav__sep" aria-hidden="true" />}
              {set.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className="nav__link"
                  onClick={(event) => {
                    event.stopPropagation()
                    close()
                  }}
                >
                  {link.label}
                </NavLink>
              ))}
            </div>
          ))}
          <NavLink
            to="/favorites"
            className="nav__link nav__link--mobile-fav"
            onClick={(event) => {
              event.stopPropagation()
              close()
            }}
          >
            {t('saved')} ({favoriteCount})
          </NavLink>
        </nav>

        <LanguageSwitcher open={langOpen} onOpenChange={handleLangChange} />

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
          ref={burgerRef}
          className={`nav__burger ${open ? 'is-open' : ''}`}
          aria-label={open ? t('navClose') : t('navOpen')}
          aria-expanded={open}
          aria-controls="primary-nav"
          onClick={handleBurgerClick}
        >
          <i />
          <i />
        </button>
      </div>
    </header>
  )
}