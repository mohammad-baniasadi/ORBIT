import { useCallback, useState, lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { useFavorites } from './hooks/useFavorites'
import { BootSplash } from './components/BootSplash'
import { Navbar } from './components/Navbar'
import { Footer } from './components/Footer'
import { HomePage } from './pages/HomePage'
import { PlanetPage } from './pages/PlanetPage'
import { FavoritesPage } from './pages/FavoritesPage'
import { MissionPage } from './pages/MissionPage'
import { MissionsPage } from './pages/MissionsPage'
import { MissionDetailPage } from './pages/MissionDetailPage'
import { TimelinePage } from './pages/TimelinePage'
import { LearnPage } from './pages/LearnPage'
import { ArticlePage } from './pages/ArticlePage'
import { ComparePage } from './pages/ComparePage'
import { AboutPage } from './pages/AboutPage'
import { NewsPage } from './pages/NewsPage'
import { MoonsPage } from './pages/MoonsPage'
import { MoonDetailPage } from './pages/MoonDetailPage'
import { LegalPage } from './pages/LegalPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { SpaceNavigator } from './components/SpaceNavigator'

const CorridorVoyage = lazy(() =>
  import('./components/CorridorVoyage').then((m) => ({ default: m.CorridorVoyage }))
)

export default function App() {
  const favorites = useFavorites()
  const [booted, setBooted] = useState(false)
  const handleBootDone = useCallback(() => setBooted(true), [])

  const shared = {
    favorites: favorites.ids,
    onToggleFavorite: favorites.toggleFavorite,
  }

  return (
    <BrowserRouter>
      {!booted && <BootSplash onDone={handleBootDone} />}
      <div className="starfield" aria-hidden="true" />
      <Navbar favoriteCount={favorites.count} />
      <main id="main">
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
          <Route path="/planets/:id" element={<PlanetPage {...shared} />} />
          <Route path="/missions" element={<MissionsPage {...shared} />} />
          <Route path="/missions/:id" element={<MissionDetailPage {...shared} />} />
          <Route path="/timeline" element={<TimelinePage />} />
          <Route path="/learn" element={<LearnPage />} />
          <Route path="/learn/:id" element={<ArticlePage />} />
          <Route path="/compare" element={<ComparePage />} />
          <Route path="/moons" element={<MoonsPage />} />
          <Route path="/moons/:id" element={<MoonDetailPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/news" element={<NewsPage />} />
          <Route path="/privacy" element={<LegalPage kind="privacy" />} />
          <Route path="/terms" element={<LegalPage kind="terms" />} />
          <Route path="/favorites" element={<FavoritesPage {...shared} />} />
          <Route path="/mission" element={<MissionPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
      <SpaceNavigator />
    </BrowserRouter>
  )
}