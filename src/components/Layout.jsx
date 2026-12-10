import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { Settings, Truck, UserRound } from 'lucide-react'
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
      {chat && (
        <a className="wa" href={chat} target="_blank" rel="noreferrer" aria-label="WhatsApp the house">
          <WhatsAppGlyph />
        </a>
      )}
    </header>
  )
}

export function BottomNav() {
  const { pathname } = useLocation()
  const { user } = useAuth()
  const items = [
    { to: '/settings', label: 'Settings', icon: Settings },
    { to: '/trace', label: 'Trace Order', icon: Truck },
    { to: '/profile', label: 'Profile', icon: UserRound },
  ]
  return (
    <nav className="nav-dock" aria-label="Member">
      {items.map((item) => {
        const Icon = item.icon
        const active = pathname === item.to
        return (
          <Link key={item.to} to={item.to} className={active ? 'active' : undefined} aria-current={active ? 'page' : undefined}>
            <Icon size={item.to === '/trace' ? 26 : 22} strokeWidth={1.7} color={item.to === '/trace' ? '#1d6b45' : 'currentColor'} />
            {item.label}
            {item.to === '/profile' && user?.unread_count > 0 && <i className="dot" />}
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
    <div className="sheet-page">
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
