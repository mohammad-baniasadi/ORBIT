import { useEffect, useRef, useState } from 'react'
import { useLanguage } from '../i18n/LanguageContext'

const STORAGE_KEY = 'orbit:music-player'
const AUDIO_SRC = '/audio/background.mp3'
const DEFAULT_VOLUME = 0.25

function loadMuted() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return false
    return Boolean(JSON.parse(raw).muted)
  } catch {
    return false
  }
}

const VolumeIcon = (
  <svg
    viewBox="0 0 24 24"
    width="16"
    height="16"
    fill="currentColor"
    aria-hidden="true"
    focusable="false"
  >
    <path d="M3 9v6h4l5 5V4L7 9H3z" />
    <path
      d="M16 8a5 5 0 0 1 0 8"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M18.5 5.5a9 9 0 0 1 0 13"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
)

const MutedIcon = (
  <svg
    viewBox="0 0 24 24"
    width="16"
    height="16"
    fill="currentColor"
    aria-hidden="true"
    focusable="false"
  >
    <path d="M3 9v6h4l5 5V4L7 9H3z" />
    <path
      d="m16 9 6 6M22 9l-6 6"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
)

export function BackgroundMusicPlayer() {
  const audioRef = useRef(null)
  const [muted, setMuted] = useState(loadMuted)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isError, setIsError] = useState(false)
  const { t } = useLanguage()

  useEffect(() => {
    const audio = new Audio()
    audio.loop = true
    audio.preload = 'metadata'
    audio.volume = DEFAULT_VOLUME
    audio.muted = muted
    audio.src = AUDIO_SRC
    audioRef.current = audio

    const onPlay = () => setIsPlaying(true)
    const onPause = () => setIsPlaying(false)
    const onError = () => {
      setIsError(true)
      console.error(
        `[BackgroundMusicPlayer] Failed to load audio "${AUDIO_SRC}". The file may be missing or in an unsupported format.`
      )
    }

    audio.addEventListener('play', onPlay)
    audio.addEventListener('pause', onPause)
    audio.addEventListener('error', onError)

    const promise = audio.play()
    if (promise) {
      promise.catch(() => {
        // Autoplay blocked by the browser — user can enable with a click.
      })
    }

    return () => {
      audio.removeEventListener('play', onPlay)
      audio.removeEventListener('pause', onPause)
      audio.removeEventListener('error', onError)
      audio.pause()
      audio.src = ''
      audioRef.current = null
    }
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ muted }))
    } catch {
      // storage unavailable — setting lives in memory
    }
  }, [muted])

  const toggleMute = () => {
    const audio = audioRef.current
    if (!audio || isError) return
    const next = !audio.muted
    audio.muted = next
    setMuted(next)
    if (!next && audio.paused) {
      const promise = audio.play()
      if (promise) {
        promise.catch(() => {
          setIsError(true)
          console.error('[BackgroundMusicPlayer] Playback failed:', new Error('blocked'))
        })
      }
    }
  }

  const label = muted ? t('musicUnmute') : t('musicMute')

  return (
    <div className="nav-music" role="group" aria-label={t('musicGroup')}>
      <button
        type="button"
        className={`nav-music__toggle ${isPlaying && !muted ? 'is-playing' : ''}`}
        onClick={toggleMute}
        disabled={isError}
        aria-label={label}
        aria-pressed={muted}
        title={label}
      >
        <span className="nav-music__eq" aria-hidden="true">
          <i className={isPlaying && !muted ? 'is-on' : ''} />
          <i className={isPlaying && !muted ? 'is-on' : ''} />
          <i className={isPlaying && !muted ? 'is-on' : ''} />
        </span>
        <span className="nav-music__label" aria-hidden="true">
          {label}
        </span>
        {muted ? MutedIcon : VolumeIcon}
      </button>
    </div>
  )
}