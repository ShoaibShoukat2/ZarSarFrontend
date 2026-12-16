import { useCallback, useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Banknote, Bell, Boxes, ClipboardList, Layers, LayoutDashboard, MessageSquare,
  LogOut, Menu, Package, Settings2, Shield, Truck, Users, Wallet, Warehouse,
} from 'lucide-react'
import api from '../../api'
import { Logo } from '../../components/visuals'
import { useAuth } from '../../context/AuthContext'

const NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/members', label: 'Members', icon: Users, key: 'pending_review' },
  { to: '/admin/products', label: 'Products', icon: Boxes },
  { to: '/admin/inventory', label: 'Inventory', icon: Layers, key: 'low_stock' },
  { to: '/admin/dispatch', label: 'Dispatch', icon: Truck, key: 'approved_today' },
  { to: '/admin/orders', label: 'Orders', icon: Package },
  { to: '/admin/payments', label: 'Payments', icon: Banknote, key: 'pending_payments' },
  { to: '/admin/withdrawals', label: 'Withdrawals', icon: Warehouse, key: 'pending_withdrawals' },
  { to: '/admin/wallets', label: 'Wallets', icon: Wallet },
  { to: '/admin/sales', label: 'Sales', icon: ClipboardList },
  { to: '/admin/tasks', label: 'Tasks', icon: Shield },
  { to: '/admin/reviews', label: 'Reviews', icon: MessageSquare, key: 'pending_reviews' },
  { to: '/admin/notices', label: 'Notices', icon: Bell },
  { to: '/admin/house', label: 'House', icon: Settings2 },
]

const DOCK = ['/admin', '/admin/inventory', '/admin/members', '/admin/reviews']

function countFor(item, stats) {
  const count = item.key ? stats?.[item.key] : 0
  return count > 0 ? count : 0
}

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [stats, setStats] = useState(null)
  const [lookups, setLookups] = useState({ members: [], products: [], tasks: [] })
  const [more, setMore] = useState(false)

  const refresh = useCallback(async () => {
    const [overview, lookup] = await Promise.all([
      api.get('/admin/overview/'),
      api.get('/admin/lookups/'),
    ])
    setStats(overview.data.stats)
    setLookups(lookup.data)
    return overview.data
  }, [])

  useEffect(() => {
    document.title = 'House desk · ZarSar'
    refresh().catch(() => {})
  }, [refresh])

  useEffect(() => {
    setMore(false)
  }, [pathname])

  useEffect(() => {
    if (!more) return undefined
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previous }
  }, [more])

  const current = NAV.find((item) => (item.end ? pathname === item.to : pathname.startsWith(item.to)))
  const dock = NAV.filter((item) => DOCK.includes(item.to))
  const rest = NAV.filter((item) => !DOCK.includes(item.to))
  const moreOn = rest.some((item) => pathname.startsWith(item.to))

  return (
    <div className="house-shell">
      <header className="house-mobile-bar">
        <Link to="/admin" aria-label="House desk">
          <Logo />
        </Link>
        <span className="house-now">{current?.label || 'House desk'}</span>
      </header>
      <aside className="house-side">
        <Link to="/admin" className="house-brand" aria-label="House desk">
          <Logo />
          <span>House desk</span>
        </Link>
        <nav>
          {NAV.map((item) => {
            const Icon = item.icon
            const count = countFor(item, stats)
            return (
              <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => isActive ? 'on' : undefined}>
                <Icon size={18} strokeWidth={1.7} />
                <span>{item.label}</span>
                {count > 0 && <b>{count}</b>}
              </NavLink>
            )
          })}
        </nav>
        <div className="house-side-foot">
          <p>{user.full_name || 'House admin'}</p>
          <Link to="/dashboard">Member desk</Link>
          <button type="button" onClick={() => { logout(); navigate('/login') }}>
            <LogOut size={16} /> Leave
          </button>
        </div>
      </aside>
      <div className="house-main">
        <Outlet context={{ stats, lookups, refresh }} />
      </div>
      <nav className="house-dock" aria-label="House desk">
        {dock.map((item) => {
          const Icon = item.icon
          const count = countFor(item, stats)
          const label = item.to === '/admin' ? 'Home' : item.label
          return (
            <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => isActive ? 'on' : undefined}>
              <Icon size={20} strokeWidth={1.7} />
              <span>{label}</span>
              {count > 0 && <b>{count > 9 ? '9+' : count}</b>}
            </NavLink>
          )
        })}
        <button type="button" className={more || moreOn ? 'on' : undefined} aria-expanded={more} onClick={() => setMore((value) => !value)}>
          <Menu size={20} strokeWidth={1.7} />
          <span>More</span>
        </button>
      </nav>
      {more && (
        <div className="house-sheet-back" onClick={() => setMore(false)} role="presentation">
          <div className="house-sheet" role="dialog" aria-label="More house tools" onClick={(event) => event.stopPropagation()}>
            <i className="sheet-grab" />
            <p className="house-sheet-name">{user.full_name || 'House admin'}</p>
            {rest.map((item) => {
              const Icon = item.icon
              const count = countFor(item, stats)
              return (
                <NavLink key={item.to} to={item.to} className={({ isActive }) => isActive ? 'on' : undefined}>
                  <Icon size={18} strokeWidth={1.7} />
                  <span>{item.label}</span>
                  {count > 0 && <b>{count}</b>}
                </NavLink>
              )
            })}
            <Link to="/dashboard">Member desk</Link>
            <button type="button" onClick={() => { logout(); navigate('/login') }}>
              <LogOut size={18} /> Leave desk
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
