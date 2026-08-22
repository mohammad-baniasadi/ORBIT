import { useState, useEffect, useRef, useCallback, useLayoutEffect } from 'react'
import { useLanguage } from '../i18n/LanguageContext'

const VIEWPORT_MARGIN = 12
const TRIGGER_GAP = 8

export function LanguageSwitcher({ open, onOpenChange }) {
  const { code, setCode, locales } = useLanguage()
  const ref = useRef(null)
  const triggerRef = useRef(null)
  const menuRef = useRef(null)
  const activeRef = useRef(null)

  const placeMenu = useCallback(() => {
    const trigger = triggerRef.current
    const menu = menuRef.current
    if (!trigger || !menu) return
    const t = trigger.getBoundingClientRect()
    const mWidth = menu.offsetWidth
    const mHeight = menu.offsetHeight
    const vw = window.innerWidth
    const vh = window.innerHeight
    if (!mWidth || !mHeight) return

    let left = t.right - mWidth
    const startAligned = t.left
    const startFits = startAligned + mWidth <= vw - VIEWPORT_MARGIN
    if (left < VIEWPORT_MARGIN && startFits) {
      left = startAligned
    }
    left = Math.min(
      Math.max(left, VIEWPORT_MARGIN),
      Math.max(VIEWPORT_MARGIN, vw - VIEWPORT_MARGIN - mWidth)
    )

    let top = t.bottom + TRIGGER_GAP
    const maxTop = vh - VIEWPORT_MARGIN - mHeight
    if (top > maxTop) top = Math.max(VIEWPORT_MARGIN, maxTop)

    menu.style.position = 'fixed'
    menu.style.top = `${Math.round(top)}px`
    menu.style.left = `${Math.round(left)}px`
    menu.style.right = 'auto'
    menu.style.bottom = 'auto'
    menu.style.maxWidth = `${Math.round(vw - VIEWPORT_MARGIN * 2)}px`
  }, [])

  useLayoutEffect(() => {
    if (!open) return undefined
    placeMenu()
    window.addEventListener('resize', placeMenu)
    window.addEventListener('scroll', placeMenu, true)
    return () => {
      window.removeEventListener('resize', placeMenu)
      window.removeEventListener('scroll', placeMenu, true)
    }
  }, [open, placeMenu])

  useEffect(() => {
    if (!open) return undefined
    const onDown = (event) => {
      if (
        ref.current &&
        !ref.current.contains(event.target) &&
        !menuRef.current?.contains(event.target)
      ) {
        onOpenChange(false)
      }
    }
    const onKey = (event) => {
      if (event.key === 'Escape') {
        onOpenChange(false)
        triggerRef.current?.focus()
      }
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, onOpenChange])

  useEffect(() => {
    if (open) activeRef.current?.focus()
  }, [open])

  const current = locales.find((l) => l.code === code) || locales[0]

  const close = () => {
    onOpenChange(false)
    triggerRef.current?.focus()
  }

  const onMenuKeyDown = (event) => {
    const menu = menuRef.current
    if (!menu) return
    const options = [...menu.querySelectorAll('.lang__opt')]
    if (!options.length) return
    const index = options.indexOf(document.activeElement)
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      options[(index + 1 + options.length) % options.length].focus()
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      options[(index - 1 + options.length) % options.length].focus()
    } else if (event.key === 'Home') {
      event.preventDefault()
      options[0].focus()
    } else if (event.key === 'End') {
      event.preventDefault()
      options[options.length - 1].focus()
    } else if (event.key === 'Tab') {
      onOpenChange(false)
    }
  }

  return (
    <div className="lang" ref={ref}>
      <button
        type="button"
        ref={triggerRef}
        className="lang__trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => onOpenChange(!open)}
      >
        <span className="lang__flag" aria-hidden="true">
          {current.flag}
        </span>
        <span className="lang__code mono">{code}</span>
        <span className="lang__caret" aria-hidden="true" />
      </button>

      {open && (
        <ul
          className="lang__menu"
          ref={menuRef}
          role="listbox"
          aria-label="Choose language"
          onKeyDown={onMenuKeyDown}
        >
          {locales.map((locale) => (
            <li key={locale.code} role="option" aria-selected={locale.code === code}>
              <button
                type="button"
                ref={locale.code === code ? activeRef : undefined}
                className={`lang__opt ${locale.code === code ? 'is-active' : ''}`}
                onClick={() => {
                  setCode(locale.code)
                  close()
                }}
              >
                <span className="lang__flag" aria-hidden="true">
                  {locale.flag}
                </span>
                <span className="lang__name">{locale.name}</span>
                <span className="lang__code mono">{locale.code}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
