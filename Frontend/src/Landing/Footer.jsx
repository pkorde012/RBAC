import { ShieldCheck } from 'lucide-react'
import { navigateTo } from '../utils/navigation'

const CURRENT_YEAR = new Date().getFullYear()

const FOOTER_COLUMNS = [
  {
    title: 'Product',
    links: [
      { label: 'Workspace Architecture', href: '/#' },
      { label: 'Role Matrix & Policies', href: '/#' },
      { label: 'Pricing', href: '/#pricing' },
      { label: 'Client Portal', href: '/#' },
    ],
  },
  {
    title: 'Security',
    links: [
      { label: 'SOC 2 & ISO Readiness', href: '/#' },
      { label: 'Audit Logging', href: '/#' },
      { label: 'Impersonation Controls', href: '/#' },
      { label: 'Break-Glass Access', href: '/#' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Documentation', href: '/#' },
      { label: 'API Reference', href: '/#' },
      { label: 'Release Notes', href: '/#' },
      { label: 'FAQs', href: '/#' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About PLAN IQ', href: '/#' },
      { label: 'Contact Sales', href: '/#' },
      { label: 'Privacy Policy', href: '/#' },
      { label: 'Terms of Service', href: '/#' },
    ],
  },
]

export function Footer({ onLogin }) {
  const handleNav = (e, href) => {
    e.preventDefault()
    if (href === '/login' && typeof onLogin === 'function') {
      onLogin()
      return
    }
    navigateTo(href)
  }

  return (
    <footer className="bg-[#0F172A] text-slate-300 border-t border-slate-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-4">
            <a
              href="/#"
              onClick={(e) => handleNav(e, '/#')}
              className="inline-flex items-center gap-2.5 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-md"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1e5b96] text-white shadow-sm">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-xl font-bold tracking-tight">PLAN IQ</span>
            </a>
            <p className="text-sm leading-relaxed text-slate-400 max-w-sm">
              Enterprise project management and multi-tier role-based access control built for
              high-assurance delivery teams, clients, and platform governance.
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={(e) => handleNav(e, '/login')}
                className="inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-800/80 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-700 cursor-pointer"
              >
                Sign in to workspace
              </button>
            </div>
          </div>

          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title}>
                <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
                  {col.title}
                </h3>
                <ul className="space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        onClick={(e) => handleNav(e, link.href)}
                        className="text-sm text-slate-400 transition hover:text-white"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>&copy; {CURRENT_YEAR} PLAN IQ. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <a
              href="/#"
              onClick={(e) => handleNav(e, '/#')}
              className="hover:text-slate-300 transition"
            >
              Status
            </a>
            <a
              href="/#"
              onClick={(e) => handleNav(e, '/#')}
              className="hover:text-slate-300 transition"
            >
              Security
            </a>
            <a
              href="/login"
              onClick={(e) => handleNav(e, '/login')}
              className="hover:text-slate-300 transition"
            >
              Workspace Login
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
