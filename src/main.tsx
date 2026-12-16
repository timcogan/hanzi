import { useState, useEffect, useLayoutEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { BookOpen, Layers, Search, Globe, ChevronDown, Settings, Check } from 'lucide-react'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/newsreader'
import './style.css'
import { loadProgress, saveProgress } from './engine'
import { AppState, useApp, Link } from './context'
import { Home } from './home'
import { Lesson, Explorer, Vocabulary, Grammar } from './study'
import { Practice, Review } from './practice'
import { SettingsPage, About } from './personal'
import { ToneStudio } from './audio'

const sections = [
  ['today', 'learn', BookOpen],
  ['review', 'review', Layers],
  ['hanzi', 'explore', Search],
] as const

function Header() {
  const { path, lang, t, change } = useApp()
  const [showLanguages, setShowLanguages] = useState(false)
  const menu = useRef<HTMLDivElement>(null)
  const language = useRef<HTMLButtonElement>(null)
  const active = path === 'practice' ? 'review' : path === 'learn' ? 'today' : path
  useEffect(() => {
    if (!showLanguages) return
    const close = (e: Event) => {
      if (!menu.current?.contains(e.target as Node)) setShowLanguages(false)
    }
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        language.current?.focus()
        setShowLanguages(false)
      }
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('focusin', close)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('focusin', close)
      document.removeEventListener('keydown', escape)
    }
  }, [showLanguages])
  return (
    <header>
      <div className="frame mast">
        <Link className="brand" to="/">
          <img src="/mandarin.png" alt="" />
          Hanzi
        </Link>
        <nav>
          {sections.map(([route, label, Icon]) => (
            <Link
              to={route === 'today' ? '/' : '/' + route}
              key={route}
              className={'tab ' + (active === route ? 'active' : '')}
              aria-label={t(label)}
              aria-current={active === route ? 'page' : undefined}
            >
              <Icon size={19} aria-hidden="true" />
              <span>{t(label)}</span>
            </Link>
          ))}
        </nav>
        <div className="utilities">
          <div className="menu" ref={menu}>
            <button
              ref={language}
              className="language"
              aria-label={t('language') + ' ' + lang.toUpperCase()}
              aria-expanded={showLanguages}
              onClick={() => setShowLanguages((open) => !open)}
            >
              <Globe size={18} />
              {lang.toUpperCase()}
              <ChevronDown size={14} />
            </button>
            {showLanguages && (
              <div className="popover">
                {(['en', 'es'] as const).map((l) => (
                  <button
                    key={l}
                    lang={l}
                    onClick={() => {
                      change({ lang: l })
                      setShowLanguages(false)
                      language.current?.focus()
                    }}
                  >
                    {l === 'en' ? 'English' : 'Español'}
                    {lang === l && <Check size={16} />}
                  </button>
                ))}
              </div>
            )}
          </div>
          <Link className="icon" to="/settings" aria-label={t('settings')}>
            <Settings size={21} />
          </Link>
        </div>
      </div>
    </header>
  )
}

function Screen() {
  const { t, lang, params, path } = useApp()
  switch (path) {
    case 'today':
      return <Home />
    case 'learn':
      return <Lesson />
    case 'review':
      return <Review />
    case 'practice':
      return <Practice />
    case 'hanzi':
      return <Explorer />
    case 'words':
      return <Vocabulary />
    case 'grammar':
      return <Grammar />
    case 'settings':
      return <SettingsPage />
    case 'about':
      return <About />
    case 'tones':
      return (
        <>
          <h1>{t('tones')}</h1>
          <ToneStudio lang={lang} initialPinyin={params.get('syllable') || undefined} />
        </>
      )
    default:
      return (
        <>
          <h1>404</h1>
          <Link className="btn" to="/">
            {t('learn')}
          </Link>
        </>
      )
  }
}
function Shell({ saved }: { saved: boolean }) {
  const { lang, t, local } = useApp()
  return (
    <>
      <a
        href="#main"
        className="skip"
        onClick={(event) => {
          // The fragment may hold a shared story. Keep it when moving keyboard focus.
          event.preventDefault()
          const main = document.getElementById('main')
          main?.focus({ preventScroll: true })
          main?.scrollIntoView()
        }}
      >
        {local('Skip to content', 'Saltar al contenido')}
      </a>
      <Header />
      <main className="frame" id="main" lang={lang} tabIndex={-1}>
        {!saved && (
          <p role="alert">
            {local(
              'Local storage is unavailable or another tab has updated it. Export before closing this tab.',
              'Almacenamiento no disponible o actualizado en otra pestaña. Exporta antes de cerrar.',
            )}
          </p>
        )}
        <Screen />
      </main>
      <footer className="frame">
        <Link to="/about">{t('about')}</Link>
      </footer>
    </>
  )
}

// Keep bookmarks for retired pages working without opening a lesson or changing progress.
function currentLocation() {
  const url = new URL(location.href)
  const page = url.pathname.replace(/\/$/, '')
  if (page === '/read') {
    url.pathname = '/'
    url.search = ''
    url.hash = ''
  } else if (page === '/learn' && !url.searchParams.has('id')) {
    url.pathname = '/'
    if (url.searchParams.has('page')) url.hash = 'path'
  } else if (page === '/progress') url.pathname = '/review'
  if (url.href !== location.href) history.replaceState(history.state, '', url)
  return url.href
}

function App() {
  const [p, set] = useState(loadProgress)
  const [saved, setSaved] = useState(true)
  const [locationKey, route] = useState(currentLocation)
  const current = new URL(locationKey)
  const path = current.pathname.split('/')[1] || 'today'
  // Refresh optional self-assessment when a card comes due.
  const [, tick] = useState(0)
  useEffect(() => {
    if (path !== 'review') return
    const timer = window.setInterval(() => tick(Date.now()), 30000)
    return () => clearInterval(timer)
  }, [path])
  const params = current.searchParams
  const reviewCard = history.state?.reviewCard
  function go(to: string, fromCard?: string) {
    // Keep the place on both history entries so browser Back and the lesson's
    // return link restore the same card without changing the public lesson URL.
    if (fromCard) history.replaceState({ reviewCard: fromCard }, '')
    const resume = fromCard ?? (path === 'learn' && to === '/review' ? reviewCard : undefined)
    history.pushState(resume ? { reviewCard: resume } : null, '', to)
    route(currentLocation())
    if (location.hash !== '#path') window.scrollTo(0, 0)
  }
  useEffect(() => {
    const reset = () => route(currentLocation())
    window.addEventListener('popstate', reset)
    return () => window.removeEventListener('popstate', reset)
  }, [])
  useEffect(() => {
    const cards = path === 'today' && location.hash === '#path' ? document.getElementById('path') : null
    const target = cards || document.getElementById('main')
    target?.focus({ preventScroll: true })
  }, [locationKey, path])
  useLayoutEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)')
    const root = document.documentElement
    const colors = document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
    const apply = () => {
      const { theme } = p.settings
      root.dataset.theme = theme === 'system' ? (media.matches ? 'dark' : 'light') : theme
      // The initial media queries follow the phone. A saved preference can override it.
      const paper = getComputedStyle(root).getPropertyValue('--paper').trim()
      for (const color of colors) color.content = paper
    }
    apply()
    if (p.settings.theme !== 'system') return
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [p.settings.theme])
  useEffect(() => {
    document.title = p.settings.script === 'traditional' ? 'Hanzi · 漢字' : 'Hanzi · 汉字'
  }, [p.settings.script])
  // Save before paint so leaving as soon as a lesson appears cannot lose its view.
  useLayoutEffect(() => {
    document.documentElement.lang = p.settings.lang
    setSaved(saveProgress(p))
  }, [p])
  return (
    <AppState.Provider value={{ path, params, go, p, set, reviewCard }}>
      <Shell saved={saved} key={locationKey} />
    </AppState.Provider>
  )
}

const root = createRoot(document.getElementById('root')!)
if (window.self === window.top) {
  root.render(<App />)
  if (import.meta.env.PROD && 'serviceWorker' in navigator)
    navigator.serviceWorker.register('/sw.js').catch(() => {})
} else {
  // Some static hosts can't send frame-ancestors. Never open learner data,
  // the microphone or offline storage from an embedded copy of the app.
  root.render(
    <main className="frame">
      <a href="/" target="_blank" rel="noopener noreferrer" className="btn">
        Open Hanzi · <span lang="es">Abrir Hanzi</span>
      </a>
    </main>,
  )
}
