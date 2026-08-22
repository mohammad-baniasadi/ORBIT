import { useCallback, useEffect, useState, lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useFavorites } from './hooks/useFavorites'
import { useLanguage } from './i18n/LanguageContext'
import { BootSplash } from './components/BootSplash'
import { Navbar } from './components/Navbar'
import { Footer } from './components/Footer'
import { HomePage } from './pages/HomePage'
import { SpaceNavigator } from './components/SpaceNavigator'

const lazyPage = (loader) =>
  lazy(() => loader().then((m) => ({ default: m[Object.keys(m)[0]] })))

const PlanetPage = lazyPage(() => import('./pages/PlanetPage'))
const FavoritesPage = lazyPage(() => import('./pages/FavoritesPage'))
const MissionPage = lazyPage(() => import('./pages/MissionPage'))
const MissionsPage = lazyPage(() => import('./pages/MissionsPage'))
const MissionDetailPage = lazyPage(() => import('./pages/MissionDetailPage'))
const TimelinePage = lazyPage(() => import('./pages/TimelinePage'))
const LearnPage = lazyPage(() => import('./pages/LearnPage'))
const ArticlePage = lazyPage(() => import('./pages/ArticlePage'))
const ComparePage = lazyPage(() => import('./pages/ComparePage'))
const AboutPage = lazyPage(() => import('./pages/AboutPage'))
const NewsPage = lazyPage(() => import('./pages/NewsPage'))
const MoonsPage = lazyPage(() => import('./pages/MoonsPage'))
const MoonDetailPage = lazyPage(() => import('./pages/MoonDetailPage'))
const StarDetailPage = lazyPage(() => import('./pages/StarDetailPage'))
const LegalPage = lazyPage(() => import('./pages/LegalPage'))
const NotFoundPage = lazyPage(() => import('./pages/NotFoundPage'))

const CorridorVoyage = lazy(() =>
  import('./components/CorridorVoyage').then((m) => ({ default: m.CorridorVoyage }))
)

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  const favorites = useFavorites()
  const { t } = useLanguage()
  const [booted, setBooted] = useState(false)
  const handleBootDone = useCallback(() => setBooted(true), [])

  const shared = {
    favorites: favorites.ids,
    onToggleFavorite: favorites.toggleFavorite,
  }

  return (
    <BrowserRouter>
      {!booted && <BootSplash onDone={handleBootDone} />}
      <ScrollToTop />
      <div className="starfield" aria-hidden="true" />
      <a className="skip-link" href="#main">
        {t('skipToContent')}
      </a>
      <Navbar favoriteCount={favorites.count} />
      <main id="main">
        <Suspense fallback={<div className="voyage-loading" aria-hidden="true" />}>
          <Routes>
          <Route path="/" element={<HomePage {...shared} />} />
          <Route
            path="/explore"
            element={
              <Suspense fallback={<div className="voyage-loading" aria-hidden="true" />}>
                <CorridorVoyage />
              </Suspense>
            }
          />
          <Route
            path="/planets/moon"
            element={<Navigate to="/moons/moon-earth" replace />}
          />
          <Route
            path="/planets/europa"
            element={<Navigate to="/moons/europa-jupiter" replace />}
          />
          <Route
            path="/planets/titan"
            element={<Navigate to="/moons/titan-saturn" replace />}
          />
          <Route path="/planets/:id" element={<PlanetPage {...shared} />} />
          <Route path="/missions" element={<MissionsPage {...shared} />} />
          <Route path="/missions/:id" element={<MissionDetailPage {...shared} />} />
          <Route path="/timeline" element={<TimelinePage />} />
          <Route path="/learn" element={<LearnPage />} />
          <Route path="/learn/:id" element={<ArticlePage />} />
          <Route path="/compare" element={<ComparePage />} />
          <Route path="/moons" element={<MoonsPage />} />
          <Route path="/moons/:id" element={<MoonDetailPage />} />
          <Route path="/stars/:id" element={<StarDetailPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/news" element={<NewsPage />} />
          <Route path="/privacy" element={<LegalPage kind="privacy" />} />
          <Route path="/terms" element={<LegalPage kind="terms" />} />
          <Route path="/favorites" element={<FavoritesPage {...shared} />} />
          <Route path="/mission" element={<MissionPage />} />
          <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <SpaceNavigator />
    </BrowserRouter>
  )
}