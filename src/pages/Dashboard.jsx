import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight, CalendarCheck, Crown, Info, MessageSquare, Shield,
  ShoppingBag, ShoppingCart, TrendingUp, Users, Wallet,
} from 'lucide-react'
import { Shell } from '../components/Layout'
import { Bottle } from '../components/visuals'
import { useAuth } from '../context/AuthContext'
import { rise, stagger } from '../motion'
import { referralLink } from '../utils'

function helloNow() {
  const hour = new Date().getHours()
  if (hour >= 5 && hour < 12) return 'Good Morning,'
  if (hour >= 12 && hour < 17) return 'Good Afternoon,'
  if (hour >= 17 && hour < 21) return 'Good Evening,'
  return 'Good Night,'
}

function Tile({ icon: Icon, title, action, to, onClick, note, busy, span }) {
  const body = (
    <>
      <Icon size={28} strokeWidth={1.5} aria-hidden="true" />
      <span className="menu-copy">
        <strong>{title}</strong>
        {note ? <small>{note}</small> : null}
        <span className="menu-pill">
          {busy ? 'Saving…' : action}
          <ArrowRight size={14} />
        </span>
      </span>
    </>
  )
  const className = span ? 'menu-card menu-span' : 'menu-card'
  if (onClick) {
    return (
      <button type="button" className={className} onClick={onClick} disabled={busy}>
        {body}
      </button>
    )
  }
  return (
    <Link to={to} className={className}>
      {body}
    </Link>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const link = referralLink(user.referral_code)
  const firstName = (user.full_name || '').trim().split(/\s+/)[0] || 'Member'
  const [copied, setCopied] = useState(false)

  async function copy() {
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1600)
    let wrote = false
    try {
      const write = navigator.clipboard.writeText(link).then(() => { wrote = true })
      const limit = new Promise((_, reject) => window.setTimeout(() => reject(new Error('slow')), 400))
      await Promise.race([write, limit])
    } catch {
      wrote = false
    }
    if (wrote) return
    const field = document.createElement('textarea')
    field.value = link
    field.setAttribute('readonly', '')
    field.style.position = 'fixed'
    field.style.left = '-9999px'
    document.body.appendChild(field)
    field.select()
    document.execCommand('copy')
    field.remove()
  }

  return (
    <Shell title="Desk" nav home>
      <div className="home-board">
        <div className="home-hero">
          <div>
            <p className="home-hello">{helloNow()}</p>
            <p className="home-name">{firstName}</p>
          </div>
          <Bottle square />
        </div>
        <motion.div className="menu-grid" variants={stagger} initial="hidden" animate="show">
          {user.is_staff && (
            <motion.div variants={rise} className="menu-span">
              <Tile icon={Shield} title="House desk" action="Open" to="/admin" span />
            </motion.div>
          )}
          <motion.div variants={rise}>
            <Tile icon={Wallet} title="Wallet" action="View" to="/wallet" />
          </motion.div>
          <motion.div variants={rise}>
            <Tile icon={TrendingUp} title="Sales History" action="View" to="/sales" />
          </motion.div>
          <motion.div variants={rise}>
            <Tile icon={Crown} title="Rank" action="View" to="/rank" note={user.rank?.label} />
          </motion.div>
          <motion.div variants={rise}>
            <Tile icon={ShoppingCart} title="Re-Order" action="Order" to="/reorder" />
          </motion.div>
          <motion.div variants={rise}>
            <Tile
              icon={Users}
              title="Refer Link"
              action={copied ? 'Copied' : 'Copy'}
              onClick={copy}
            />
          </motion.div>
          <motion.div variants={rise}>
            <Tile icon={CalendarCheck} title="ZarSar Promotion" action="Open" to="/tasks" />
          </motion.div>
          <motion.div variants={rise}>
            <Tile icon={MessageSquare} title="Reviews" action="View" to="/reviews" />
          </motion.div>
          <motion.div variants={rise}>
            <Tile icon={ShoppingBag} title="Shopping Link" action="Visit" to="/shop" />
          </motion.div>
          <motion.div variants={rise}>
            <Tile icon={Info} title="About Us" action="Read" to="/about" />
          </motion.div>
        </motion.div>
      </div>
    </Shell>
  )
}
