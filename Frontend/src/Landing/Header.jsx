import { useEffect, useState } from 'react'
import { navigateTo } from '../utils/navigation'

const DESKTOP_NAV_LINKS = [
  { label: 'Features', href: '/#' },
  { label: 'Solutions', href: '/#' },
  { label: 'Pricing', href: '/#pricing' },
  { label: 'Security', href: '/#' },
  { label: 'Resources', href: '/#' },
  { label: 'FAQs', href: '/#' },
]

const MOBILE_NAV_LINKS = [
  { label: 'How It Works', href: '/#' },
  ...DESKTOP_NAV_LINKS,
]

export function Header({ onLogin }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  useEffect(() => {
    if (!isMenuOpen) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsMenuOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isMenuOpen])

  const handleNav = (e, path) => {
    e.preventDefault()
    setIsMenuOpen(false)
    navigateTo(path)
  }

  const handleLogin = () => {
    setIsMenuOpen(false)
    if (onLogin) {
      onLogin()
    } else {
      navigateTo('/login')
    }
  }

  return (
    <header className="sticky top-0 z-50 w-full bg-[#1e5b96] shadow-xs">
      <div className="mx-auto flex h-14 sm:h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand / Logo */}
        <a
          href="/"
          onClick={(e) => handleNav(e, '/')}
          className="flex shrink-0 items-center gap-1 group transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 rounded-md"
          aria-label="Plan IQ Home"
        >
          <div className="flex items-center text-[clamp(20px,3vw,26px)] font-medium text-white">
            Plan
            <span className="ml-1.5 flex h-[clamp(24px,3.5vw,32px)] items-center justify-center rounded-md bg-white/20 px-1.5 text-[clamp(15px,2.2vw,20px)] font-semibold leading-none backdrop-blur-sm">
              IQ
            </span>
          </div>
        </a>

        {/* Laptop / Desktop Navigation (1024px+) */}
        <nav
          className="hidden lg:flex items-center gap-6 xl:gap-9 text-[15px] font-medium text-white/90"
          aria-label="Main navigation"
        >
          {DESKTOP_NAV_LINKS.map(({ label, href }) => (
            <a
              key={label}
              href={href}
              onClick={(e) => handleNav(e, href)}
              className="relative whitespace-nowrap py-1 transition-colors duration-200 text-white/90 hover:text-white after:content-[''] after:absolute after:bottom-[-2px] after:left-0 after:h-[2.5px] after:w-0 after:bg-[#facc15] hover:after:w-full after:transition-all after:duration-250 after:rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 rounded-xs"
            >
              <span>{label}</span>
            </a>
          ))}
        </nav>

        {/* Action Area (Tablet/Desktop Buttons & Mobile/Tablet Toggle) */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={handleLogin}
            className="hidden sm:inline-flex items-center justify-center whitespace-nowrap cursor-pointer rounded-lg border border-white/40 bg-transparent px-4 py-2 xl:px-5 text-sm xl:text-[15px] font-semibold text-white transition hover:bg-white/10 hover:border-white/70 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            Login
          </button>

          <button
            type="button"
            onClick={(e) => handleNav(e, '/#')}
            className="hidden sm:inline-flex items-center justify-center whitespace-nowrap cursor-pointer rounded-lg bg-white px-4 py-2 xl:px-5 text-sm xl:text-[15px] font-bold text-[#1e5b96] shadow-sm transition hover:bg-slate-50 hover:shadow-md active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            Book a demo
          </button>

          {/* Hamburger Icon (Mobile & Tablet < 1024px) */}
          <button
            type="button"
            className="lg:hidden flex items-center justify-center p-2 -mr-2 text-white hover:bg-white/10 rounded-md transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-nav-menu"
          >
            <svg className="w-6 h-6 sm:w-7 sm:h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              {isMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Menu Dropdown (< 1024px) */}
      {isMenuOpen && (
        <div
          id="mobile-nav-menu"
          className="absolute top-full left-0 w-full max-h-[calc(100vh-3.5rem)] overflow-y-auto bg-[#1e5b96] border-t border-white/15 shadow-xl lg:hidden"
        >
          <div className="mx-auto max-w-7xl flex flex-col px-4 sm:px-6 py-5 space-y-1 text-base font-medium text-white/90">
            {MOBILE_NAV_LINKS.map(({ label, href }) => (
              <a
                key={label}
                href={href}
                onClick={(e) => handleNav(e, href)}
                className="transition hover:text-white hover:pl-1.5 py-3 border-b border-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 rounded-xs"
              >
                {label}
              </a>
            ))}

            {/* Action buttons inside menu only on small mobile (< 640px) */}
            <div className="sm:hidden pt-4 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleLogin}
                className="w-full cursor-pointer rounded-lg border border-white/40 bg-transparent px-4 py-3 text-sm font-bold text-white transition hover:bg-white/10 active:scale-95"
              >
                Login
              </button>

              <button
                type="button"
                onClick={(e) => handleNav(e, '/#')}
                className="w-full cursor-pointer rounded-lg bg-white px-4 py-3 text-sm font-bold text-[#1e5b96] shadow-sm transition hover:bg-slate-50 active:scale-95"
              >
                Book a demo
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
