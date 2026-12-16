import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { Home, Package, Settings, UserRound } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { waLink } from '../utils'
import GiftCelebration from './GiftCelebration'
import { Botanicals, Logo, WhatsAppGlyph } from './visuals'

export function Header({ home: homeScreen = false }) {
  const { user, company, refreshUser, setPendingNotice } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [busy, setBusy] = useState(false)
  const chat = waLink(company)
  const home = user?.account_status === 'approved' ? '/dashboard' : '/shop'

  async function openDashboard() {
    if (busy) return
    setBusy(true)
    let latest = user
    try {
      latest = await refreshUser()
    } catch {
      /* use the account already on screen */
    } finally {
      setBusy(false)
    }
    if (latest?.account_status === 'approved') {
      setPendingNotice(false)
      navigate('/dashboard')
      return
    }
    if (latest?.account_status === 'rejected') {
      setPendingNotice(false)
      if (pathname !== '/review') navigate('/review')
      return
    }
    setPendingNotice(true)
    if (latest?.account_status === 'under_review' && pathname !== '/review') navigate('/review')
  }

  return (
    <header className="site-header">
      <Link to={home} aria-label={company?.house_name || 'Home'}>
        <Logo />
      </Link>
      <div className="header-actions">
        {homeScreen && user ? (
          <Link to="/profile" className="home-avatar" aria-label="Profile">
            <UserRound size={20} strokeWidth={1.8} />
            {user.unread_count > 0 && <i className="dot" />}
          </Link>
        ) : (
          <>
            {user && (
              <button type="button" className="header-dash" onClick={openDashboard} disabled={busy}>
                Dashboard
              </button>
            )}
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
          </>
        )}
      </div>
    </header>
  )
}

const DOCK = [
  { to: '/dashboard', label: 'Home', icon: Home, match: ['/dashboard'] },
  { to: '/trace', label: 'Track Parcel', icon: Package, feature: true, match: ['/trace'] },
  { to: '/settings', label: 'Setting', icon: Settings, match: ['/settings', '/profile'] },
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
              {item.to === '/settings' && user?.unread_count > 0 && <i className="dot" />}
            </span>
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}

export function Shell({ title, nav = false, home = false, children }) {
  const reduce = useReducedMotion()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { user, pendingNotice, impersonating, leaveMemberDesk } = useAuth()
  const [returning, setReturning] = useState(false)
  const showNotice = pendingNotice && user && user.account_status !== 'approved' && pathname !== '/review'

  async function returnToHouse() {
    setReturning(true)
    try {
      await leaveMemberDesk()
      navigate('/admin/members')
    } catch {
      navigate('/login')
    } finally {
      setReturning(false)
    }
  }
  useEffect(() => {
    document.title = title ? `${title} · ZarSar` : 'ZarSar · Scent & Network'
  }, [title])
  return (
    <div className={[nav ? 'sheet-page has-nav' : 'sheet-page', home ? 'home-page' : ''].filter(Boolean).join(' ')}>
      <Header home={home} />
      <div className={home ? 'sheet sheet-night' : 'sheet'}>
        {!home && <Botanicals />}
        <motion.main
          className="sheet-main"
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          {impersonating && (
            <div className="desk-return" role="status">
              <span>Inside {user?.full_name || user?.email || 'this member'}’s account</span>
              <button type="button" onClick={returnToHouse} disabled={returning}>
                {returning ? 'Returning…' : 'Back to admin'}
              </button>
            </div>
          )}
          {showNotice && (
            <p className="form-ok pending-banner" role="status">We will message you on WhatsApp when the account is approved.</p>
          )}
          {children}
        </motion.main>
      </div>
      {nav && <BottomNav />}
      {user?.account_status === 'approved' && <GiftCelebration />}
    </div>
  )
}
