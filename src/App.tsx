import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { Docs } from './pages/Docs'
import { Landing } from './pages/Landing'
import { Quickstart } from './pages/Quickstart'
import { Sandbox } from './pages/Sandbox'

const Reference = lazy(() =>
  import('./pages/Reference').then((module) => ({ default: module.Reference })),
)

type Route =
  | { name: 'landing' }
  | { name: 'quickstart' }
  | { name: 'reference' }
  | { name: 'sandbox' }
  | { name: 'docs'; slug: string }

function parseHash(hash: string): Route {
  const path = hash.replace(/^#/, '') || '/'
  if (path.startsWith('/quickstart')) return { name: 'quickstart' }
  if (path.startsWith('/reference')) return { name: 'reference' }
  if (path.startsWith('/sandbox')) return { name: 'sandbox' }
  if (path.startsWith('/docs')) {
    const slug = path.split('/')[2] || 'prd'
    return { name: 'docs', slug }
  }
  return { name: 'landing' }
}

function useHashRoute(): Route {
  const [hash, setHash] = useState(() => window.location.hash || '#/')
  useEffect(() => {
    const onChange = () => setHash(window.location.hash || '#/')
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return useMemo(() => parseHash(hash), [hash])
}

function useTheme() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const stored = window.localStorage.getItem('meridian-theme')
    if (stored === 'dark' || stored === 'light') {
      return stored
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    window.localStorage.setItem('meridian-theme', theme)
  }, [theme])

  return {
    theme,
    toggle: () => setTheme((current) => (current === 'dark' ? 'light' : 'dark')),
  }
}

export default function App() {
  const route = useHashRoute()
  const { theme, toggle } = useTheme()
  const logo = `${import.meta.env.BASE_URL}favicon.svg`

  return (
    <div className="shell">
      <header className="nav">
        <a className="brand" href="#/">
          <img src={logo} alt="" />
          Meridian Pay
        </a>
        <nav className="nav-links" aria-label="Primary">
          <a href="#/" className={route.name === 'landing' ? 'active' : undefined}>
            Overview
          </a>
          <a
            href="#/quickstart"
            className={route.name === 'quickstart' ? 'active' : undefined}
          >
            Quickstart
          </a>
          <a
            href="#/reference"
            className={route.name === 'reference' ? 'active' : undefined}
          >
            API reference
          </a>
          <a
            href="#/sandbox"
            className={route.name === 'sandbox' ? 'active' : undefined}
          >
            Sandbox
          </a>
          <a href="#/docs/prd" className={route.name === 'docs' ? 'active' : undefined}>
            Docs
          </a>
          <button className="theme-toggle" type="button" onClick={toggle}>
            {theme === 'dark' ? 'Light' : 'Dark'}
          </button>
        </nav>
      </header>

      {route.name === 'landing' ? <Landing /> : null}
      {route.name === 'quickstart' ? <Quickstart /> : null}
      {route.name === 'reference' ? (
        <Suspense fallback={<p className="page muted">Loading API reference…</p>}>
          <Reference />
        </Suspense>
      ) : null}
      {route.name === 'sandbox' ? <Sandbox /> : null}
      {route.name === 'docs' ? <Docs slug={route.slug} /> : null}

      <footer className="footer">
        Personal portfolio project by Priyesh Singh (github.com/priyeshrk003). Not
        affiliated with any company. All data is fictional.
      </footer>
    </div>
  )
}
