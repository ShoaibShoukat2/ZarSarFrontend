import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import api from '../api'
import { Shell } from '../components/Layout'
import { useAuth } from '../context/AuthContext'
import { pkr } from '../utils'

const LADDER = [
  { code: 'bronze',      label: 'Bronze Seller',    sales: 0,    bonus: 0,      color: '#cd7f32', glow: 'rgba(205,127,50,.35)'  },
  { code: 'silver',      label: 'Silver Seller',    sales: 3,    bonus: 300,    color: '#c0c0c0', glow: 'rgba(192,192,192,.35)' },
  { code: 'gold',        label: 'Gold Seller',      sales: 10,   bonus: 500,    color: '#d4a94a', glow: 'rgba(212,169,74,.4)'   },
  { code: 'ruby',        label: 'Ruby Seller',      sales: 25,   bonus: 700,    color: '#e0294a', glow: 'rgba(224,41,74,.35)'   },
  { code: 'sapphire',    label: 'Sapphire Seller',  sales: 50,   bonus: 1000,   color: '#2a6fe0', glow: 'rgba(42,111,224,.35)'  },
  { code: 'emerald',     label: 'Emerald Seller',   sales: 150,  bonus: 3000,   color: '#27ae60', glow: 'rgba(39,174,96,.35)'   },
  { code: 'platinum',    label: 'Platinum Seller',  sales: 300,  bonus: 5000,   color: '#a8b8c8', glow: 'rgba(168,184,200,.35)' },
  { code: 'diamond',     label: 'Diamond Seller',   sales: 500,  bonus: 15000,  color: '#7be8f8', glow: 'rgba(123,232,248,.35)' },
  { code: 'royal_seller',label: 'Royal Seller',     sales: 800,  bonus: 50000,  color: '#9b59b6', glow: 'rgba(155,89,182,.35)'  },
  { code: 'ambassador',  label: 'ZarSar Ambassador',sales: 1000, bonus: 100000, color: '#f0c040', glow: 'rgba(240,192,64,.4)'   },
]

function CrownIcon({ color, size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3 17L5 9L9 13L12 7L15 13L19 9L21 17H3Z"
        fill={color}
        stroke={color}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <rect x="3" y="17.5" width="18" height="2" rx="1" fill={color} />
    </svg>
  )
}

function getRankCode(label) {
  const found = LADDER.find((r) => r.label === label)
  return found?.code || 'bronze'
}

export default function Rank() {
  const { user } = useAuth()
  const [salesCount, setSalesCount] = useState(null)

  useEffect(() => {
    let live = true
    api.get('/sales/').then(({ data }) => {
      if (live) setSalesCount(Number(data.count) || 0)
    }).catch(() => {})
    return () => { live = false }
  }, [])

  const sales = salesCount ?? Number(user?.rank?.sales || 0)

  // Current rank = highest rank where sales >= required
  const currentRank = [...LADDER].reverse().find((r) => sales >= r.sales) || LADDER[0]
  const currentIndex = LADDER.findIndex((r) => r.code === currentRank.code)
  const nextRank = LADDER[currentIndex + 1] || null

  return (
    <Shell title="Rank" nav>
      <h1 className="page-title">Your Rank</h1>

      {/* Current rank hero card */}
      <section
        className="rank-hero"
        style={{
          '--rank-color': currentRank.color,
          '--rank-glow': currentRank.glow,
          borderColor: currentRank.color,
          boxShadow: `0 0 24px ${currentRank.glow}`,
        }}
      >
        <span className="rank-hero-kicker">Current Rank</span>
        <div className="rank-hero-crown">
          <CrownIcon color={currentRank.color} size={36} />
        </div>
        <strong className="rank-hero-label" style={{ color: currentRank.color }}>
          {currentRank.label}
        </strong>
        <p className="rank-hero-sub">
          {sales} verified sale{sales === 1 ? '' : 's'}
          {nextRank ? ` · ${nextRank.sales - sales} more for ${nextRank.label}` : ' · Top rank achieved!'}
        </p>
        {nextRank && (
          <div className="rank-progress-bar">
            <div
              className="rank-progress-fill"
              style={{
                width: `${Math.min(100, Math.round((sales / nextRank.sales) * 100))}%`,
                background: currentRank.color,
              }}
            />
          </div>
        )}
      </section>

      {/* Ranking table */}
      <section className="rank-table-wrap">
        <div className="rank-table-head">
          <div className="rank-table-logo">
            <span className="rank-logo-z">Z</span>
            <span className="rank-logo-name">ZarSar<small>SCENTS & NETWORK</small></span>
          </div>
          <div className="rank-table-title">
            <h2>Seller Ranking System</h2>
            <span className="rank-motto">Sell More… Earn More… Grow More…</span>
          </div>
        </div>

        <div className="rank-cols-header">
          <span>Rank</span>
          <span>Required Sales</span>
          <span>Bonus Amount</span>
        </div>

        <div className="rank-rows">
          {LADDER.map((rank, index) => {
            const achieved = sales >= rank.sales
            const isCurrent = rank.code === currentRank.code
            return (
              <div
                key={rank.code}
                className={[
                  'rank-row',
                  isCurrent ? 'rank-row-current' : '',
                  achieved && !isCurrent ? 'rank-row-done' : '',
                ].filter(Boolean).join(' ')}
                style={isCurrent ? {
                  '--rank-color': rank.color,
                  borderColor: rank.color,
                  background: `linear-gradient(90deg, rgba(0,0,0,.0) 0%, ${rank.glow} 100%)`,
                } : {}}
              >
                <span className="rank-row-name">
                  <span className="rank-row-crown">
                    <CrownIcon color={isCurrent ? rank.color : achieved ? rank.color : 'rgba(176,137,72,.3)'} size={18} />
                  </span>
                  <span style={{ color: isCurrent ? rank.color : achieved ? '#f0e2c4' : 'rgba(240,226,196,.5)' }}>
                    {rank.label}
                  </span>
                  {isCurrent && <span className="rank-you-badge">YOU</span>}
                </span>
                <span className="rank-row-sales" style={{ color: isCurrent ? rank.color : achieved ? '#d4a94a' : 'rgba(176,137,72,.5)' }}>
                  {rank.sales === 0 ? '0 Sales' : `${rank.sales}+ Sales`}
                </span>
                <span className="rank-row-bonus">
                  {rank.bonus === 0
                    ? <span className="rank-starting">— Starting Rank</span>
                    : <span style={{ color: isCurrent ? rank.color : achieved ? '#d4a94a' : 'rgba(176,137,72,.4)' }}>
                        Rs. {rank.bonus.toLocaleString()}
                      </span>
                  }
                  {achieved && (
                    <span className="rank-check" style={{ color: rank.color }}>
                      <Check size={14} strokeWidth={2.5} />
                    </span>
                  )}
                </span>
              </div>
            )
          })}
        </div>

        <div className="rank-table-footer">
          <span className="rank-trophy">🏆</span>
          <div>
            <strong>Your Hard Work Gets You Bigger Rewards!</strong>
            <span>— Join ZarSar – Sell, Earn & Grow —</span>
          </div>
        </div>
      </section>
    </Shell>
  )
}
