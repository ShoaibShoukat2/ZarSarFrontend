import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Award, ClipboardList, Copy, Globe, Info, ListChecks, Shield, ShoppingCart, Wallet } from 'lucide-react'
import { Shell } from '../components/Layout'
import { FrameIcon } from '../components/visuals'
import { useAuth } from '../context/AuthContext'
import { rise, stagger } from '../motion'
import { greeting, referralLink } from '../utils'

export default function Dashboard() {
  const { user } = useAuth()
  const link = referralLink(user.referral_code)
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(link)
    } catch {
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
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }

  return (
    <Shell title="Desk" nav>
      <p className="desk-only welcome">{greeting(user.full_name)}</p>
      <motion.div className="dash-grid" variants={stagger} initial="hidden" animate="show">
        {user.is_staff && (
          <motion.div variants={rise} className="dash-span">
            <Link className="dash-row" to="/admin">
              <div className="dash-main">
                <FrameIcon><Shield size={22} /></FrameIcon>
                <div className="dash-copy">
                  <h2>House desk</h2>
                  <p>Operate members, payments, orders, and the atelier.</p>
                </div>
              </div>
              <div className="gold-bar">Open admin <ArrowRight size={18} /></div>
            </Link>
          </motion.div>
        )}
        <motion.div variants={rise} className="dash-span">
          <Link className="dash-row" to="/wallet">
            <div className="dash-main">
              <FrameIcon><Wallet size={22} /></FrameIcon>
              <div className="dash-copy"><h2>Wallet</h2></div>
            </div>
            <div className="gold-bar">Click to View <ArrowRight size={18} /></div>
          </Link>
        </motion.div>
        <motion.div variants={rise}>
          <Link className="dash-row" to="/sales">
            <div className="dash-main">
              <FrameIcon><ClipboardList size={22} /></FrameIcon>
              <div className="dash-copy">
                <h2>Sales History</h2>
                <div className="gold-bar"><ArrowRight size={18} /></div>
              </div>
            </div>
          </Link>
        </motion.div>
        <motion.div variants={rise}>
          <Link className="dash-row" to="/reorder">
            <div className="dash-main">
              <FrameIcon><ShoppingCart size={22} /></FrameIcon>
              <div className="dash-copy">
                <h2>Re-Order</h2>
                <p>Quickly place a repeat order.</p>
              </div>
            </div>
          </Link>
        </motion.div>
        <motion.div variants={rise} className="dash-span">
          <div className="dash-row">
            <h2>Shopping Link / Referral Link</h2>
            <div className="url-box">
              <code>{link}</code>
              <button type="button" className="copy-btn" onClick={copy}>
                <Copy size={14} /> {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
        </motion.div>
        <motion.div variants={rise}>
          <Link className="dash-row" to="/tasks">
            <div className="dash-main">
              <FrameIcon><ListChecks size={22} /></FrameIcon>
              <div className="dash-copy">
                <h2>Daily Tasks</h2>
                <div className="gold-bar"><ArrowRight size={18} /></div>
              </div>
            </div>
          </Link>
        </motion.div>
        <motion.div variants={rise}>
          <Link className="dash-row" to="/certificates">
            <div className="dash-main">
              <FrameIcon><Award size={22} /></FrameIcon>
              <div className="dash-copy">
                <h2>Certificates</h2>
                <div className="gold-bar">View Certificates</div>
              </div>
            </div>
          </Link>
        </motion.div>
        <motion.div variants={rise} className="dash-span">
          <Link className="dash-row" to="/about">
            <div className="dash-main">
              <FrameIcon><Info size={22} /></FrameIcon>
              <div className="dash-copy">
                <h2>About Us</h2>
                <div className="gold-bar"><Globe size={16} /> The house <ArrowRight size={18} /></div>
              </div>
            </div>
          </Link>
        </motion.div>
      </motion.div>
    </Shell>
  )
}
