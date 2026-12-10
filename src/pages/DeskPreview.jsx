import { Link } from 'react-router-dom'
import { ArrowRight, Award, ClipboardList, Copy, Globe, Info, ListChecks, Shield, ShoppingCart, Wallet } from 'lucide-react'
import { Shell } from '../components/Layout'
import { FrameIcon } from '../components/visuals'

const link = 'http://127.0.0.1:5173/join/ZSDEMO1VERYLONGCODE'

export default function DeskPreview() {
  return (
    <Shell title="Desk" nav>
      <p className="welcome">Good evening, ZarSar Member</p>
      <div className="dash-grid">
        <div className="dash-span">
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
        </div>
        <div className="dash-span">
          <Link className="dash-row" to="/wallet">
            <div className="dash-main">
              <FrameIcon><Wallet size={22} /></FrameIcon>
              <div className="dash-copy"><h2>Wallet</h2></div>
            </div>
            <div className="gold-bar">Click to View <ArrowRight size={18} /></div>
          </Link>
        </div>
        <div>
          <Link className="dash-row" to="/sales">
            <div className="dash-main">
              <FrameIcon><ClipboardList size={22} /></FrameIcon>
              <div className="dash-copy">
                <h2>Sales History</h2>
                <div className="gold-bar"><ArrowRight size={18} /></div>
              </div>
            </div>
          </Link>
        </div>
        <div>
          <Link className="dash-row" to="/reorder">
            <div className="dash-main">
              <FrameIcon><ShoppingCart size={22} /></FrameIcon>
              <div className="dash-copy">
                <h2>Re-Order</h2>
                <p>Quickly place a repeat order.</p>
              </div>
            </div>
          </Link>
        </div>
        <div className="dash-span">
          <div className="dash-row">
            <h2>Shopping Link / Referral Link</h2>
            <div className="url-box">
              <code>{link}</code>
              <button type="button" className="copy-btn"><Copy size={14} /> Copy</button>
            </div>
          </div>
        </div>
        <div>
          <Link className="dash-row" to="/tasks">
            <div className="dash-main">
              <FrameIcon><ListChecks size={22} /></FrameIcon>
              <div className="dash-copy">
                <h2>Daily Tasks</h2>
                <div className="gold-bar"><ArrowRight size={18} /></div>
              </div>
            </div>
          </Link>
        </div>
        <div>
          <Link className="dash-row" to="/certificates">
            <div className="dash-main">
              <FrameIcon><Award size={22} /></FrameIcon>
              <div className="dash-copy">
                <h2>Certificates</h2>
                <div className="gold-bar">View Certificates</div>
              </div>
            </div>
          </Link>
        </div>
        <div className="dash-span">
          <Link className="dash-row" to="/about">
            <div className="dash-main">
              <FrameIcon><Info size={22} /></FrameIcon>
              <div className="dash-copy">
                <h2>About Us</h2>
                <div className="gold-bar"><Globe size={16} /> The house <ArrowRight size={18} /></div>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </Shell>
  )
}
