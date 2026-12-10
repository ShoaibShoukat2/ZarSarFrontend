import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { LayoutDashboard, Settings, ShoppingBag, Truck, UserRound, Wallet } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { waLink } from '../utils'
import { Botanicals, Logo, WhatsAppGlyph } from './visuals'

export function Header() {
  const { user, company } = useAuth()
  const chat = waLink(company)
  const home = user?.account_status === 'approved' ? '/dashboard' : '/shop'
  return (
    <header className="site-header">
      <Link to={home} aria-label={company?.house_name || 'Home'}>
        <Logo />
      </Link>
      <div className="header-actions">
        {user && (
          <Link to="/settings" className="header-gear" aria-label="Settings">
            <Settings size={20} strokeWidth={1.7} />
          </Link>
        )}
        {chat && (
          <a className="wa" href={chat} target="_blank" rel="noreferrer" aria-label="WhatsApp the house">
            <WhatsAppGlyph />
          </a>
        )}
      </div>
    </header>
  )
}

const DOCK = [
  { to: '/dashboard', label: 'Desk', icon: LayoutDashboard, match: ['/dashboard', '/sales', '/tasks', '/certificates', '/reorder', '/about'] },
  { to: '/wallet', label: 'Wallet', icon: Wallet, match: ['/wallet'] },
  { to: '/trace', label: 'Trace', icon: Truck, feature: true, match: ['/trace'] },
  { to: '/shop', label: 'Shop', icon: ShoppingBag, match: ['/shop', '/payment'] },
  { to: '/profile', label: 'Profile', icon: UserRound, match: ['/profile', '/settings'] },
]

export function BottomNav() {
  const { pathname } = useLocation()
  const { user } = useAuth()
  return (
    <nav className="nav-dock" aria-label="Member">
      {DOCK.map((item) => {
        const Icon = item.icon
        const active = item.match.includes(pathname)
        return (
          <Link key={item.to} to={item.to} className={[active ? 'active' : '', item.feature ? 'feature' : ''].filter(Boolean).join(' ') || undefined} aria-current={active ? 'page' : undefined}>
            <span className={item.feature ? 'nav-orb' : 'nav-ico'}>
              <Icon size={item.feature ? 22 : 21} strokeWidth={1.7} />
              {item.to === '/profile' && user?.unread_count > 0 && <i className="dot" />}
            </span>
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}

export function Shell({ title, nav = false, children }) {
  const reduce = useReducedMotion()
  useEffect(() => {
    document.title = title ? `${title} · ZarSar` : 'ZarSar · Scent & Network'
  }, [title])
  return (
    <div className={nav ? 'sheet-page has-nav' : 'sheet-page'}>
      <Header />
      <div className="sheet">
        <Botanicals />
        <motion.main
          className="sheet-main"
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          {children}
        </motion.main>
      </div>
      {nav && <BottomNav />}
    </div>
  )
}
