import { useEffect, useRef, useState } from 'react'
import { getChatReply, CHAT_MODE } from '../services/chatService'
import { useLanguage } from '../i18n/LanguageContext'

let nextId = 0

export function SpaceNavigator() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const { t, code, setCode, data } = useLanguage()
  const chat = data().chat || {}
  const welcome = chat.welcome || ''
  const fallbackReply = chat.fallback || ''
  const replies = chat.replies || []
  const [messages, setMessages] = useState([
    { id: nextId++, role: 'assistant', content: welcome },
  ])
  const rootRef = useRef(null)
  const inputRef = useRef(null)
  const listRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
        inputRef.current?.focus()
      }
    }
    const onPointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [open])

  useEffect(() => {
    if (!open || !inputRef.current) return
    const t = window.setTimeout(() => inputRef.current.focus(), 50)
    return () => window.clearTimeout(t)
  }, [open])

  useEffect(() => {
    const list = listRef.current
    if (!list) return
    list.scrollTop = list.scrollHeight
  }, [messages, typing, open])

  const send = async () => {
    const text = input.trim()
    if (!text || typing) return

    const userMessage = { id: nextId++, role: 'user', content: text }
    const history = [...messages, userMessage]
    setMessages(history)
    setInput('')
    setTyping(true)

    try {
      const { reply, locale } = await getChatReply(history, {
        code,
        replies,
        fallback: fallbackReply,
        welcome,
      })
      if (locale && locale !== code) setCode(locale)
      setMessages((prev) => [
        ...prev,
        { id: nextId++, role: 'assistant', content: reply },
      ])
    } catch (error) {
      console.error('[SpaceNavigator] Failed to get reply:', error)
      setMessages((prev) => [
        ...prev,
        {
          id: nextId++,
          role: 'assistant',
          content:
            fallbackReply || 'Signal lost mid-transmission. Open a fresh channel and try again — the planets aren’t going anywhere.',
        },
      ])
    } finally {
      setTyping(false)
    }
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      send()
    }
  }

  const isLive = CHAT_MODE === 'live'

  return (
    <div className="navigator" ref={rootRef}>
      <button
        type="button"
        className="navigator__fab"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="navigator-panel"
        aria-label={open ? t('closeNavigator') : t('openNavigator')}
      >
        {open ? (
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" focusable="false">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" focusable="false">
            <circle cx="12" cy="12" r="3.2" fill="currentColor" stroke="none" />
            <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-18 12 12)" />
            <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(38 12 12)" opacity="0.55" />
          </svg>
        )}
        <span className="navigator__ping" aria-hidden="true" />
      </button>

      <section
        id="navigator-panel"
        className={`navigator__panel ${open ? 'is-open' : ''}`}
        aria-label={t('navigatorChat')}
        aria-hidden={!open}
      >
        <header className="navigator__head">
          <span className="navigator__mark" aria-hidden="true" />
          <div className="navigator__head-text">
            <p className="navigator__eyebrow mono">
              {isLive ? t('guideTitle') : `${t('guideTitle')} · ${t('demoFeed')}`}
            </p>
            <p className="navigator__sub">{t('navigatorSub')}</p>
          </div>
        </header>

        <div
          ref={listRef}
          className="navigator__log"
          role="log"
          aria-live="polite"
          aria-relevant="additions"
        >
          {messages.map((message) => (
            <p
              key={message.id}
              className={`navigator__msg navigator__msg--${message.role}`}
            >
              {message.content}
            </p>
          ))}
          {typing && (
            <p className="navigator__msg navigator__msg--assistant" aria-hidden="true">
              <span className="navigator__typing" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span className="visually-hidden">{t('typing')}</span>
            </p>
          )}
        </div>

        <form
          className="navigator__composer"
          onSubmit={(event) => {
            event.preventDefault()
            send()
          }}
        >
          <label className="visually-hidden" htmlFor="navigator-input">
            {t('askNavigator')}
          </label>
          <input
            id="navigator-input"
            ref={inputRef}
            className="navigator__input"
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t('navigatorPlaceholder')}
            autoComplete="off"
            enterKeyHint="send"
            disabled={typing}
          />
          <button
            type="submit"
            className="navigator__send"
            disabled={!input.trim() || typing}
            aria-label={t('sendMessage')}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true" focusable="false">
              <path d="M3 11l18-8-8 18-2.5-7.5L3 11z" />
            </svg>
          </button>
        </form>
      </section>
    </div>
  )
}