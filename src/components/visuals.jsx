import { useId } from 'react'
import { useAuth } from '../context/AuthContext'

function goldGradient(id) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor="#f8ecc8" />
      <stop offset="46%" stopColor="#e0c17a" />
      <stop offset="100%" stopColor="#8d6730" />
    </linearGradient>
  )
}

export function Mark({ className = 'tier-mark' }) {
  const raw = useId().replace(/:/g, '')
  const id = `gold-${raw}`
  return (
    <svg className={className} viewBox="0 0 88 64" aria-hidden="true">
      <defs>{goldGradient(id)}</defs>
      <g fill={`url(#${id})`}>
        <circle cx="8" cy="18" r="1.3" />
        <circle cx="14" cy="12" r="1.7" />
        <circle cx="21" cy="17" r="1.15" />
        <circle cx="13" cy="23" r="0.9" />
      </g>
      <path d="M16 18 C22 16 27 20 31 23" fill="none" stroke={`url(#${id})`} strokeWidth="0.8" />
      <path d="M24 22 H54 L34 46 H58" fill="none" stroke={`url(#${id})`} strokeWidth="3.1" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M60 16 L70 24 L78 10" fill="none" stroke={`url(#${id})`} strokeWidth="1.15" />
      <circle cx="60" cy="16" r="1.5" fill={`url(#${id})`} />
      <circle cx="70" cy="24" r="1.45" fill={`url(#${id})`} />
      <circle cx="78" cy="10" r="1.35" fill={`url(#${id})`} />
      <rect x="80" y="14" width="6.5" height="6.5" transform="rotate(45 83.2 17.2)" fill="none" stroke={`url(#${id})`} strokeWidth="1.2" />
    </svg>
  )
}

export function Logo({ size = 'md' }) {
  const { company } = useAuth()
  return (
    <span className={size === 'lg' ? 'logo logo-lg' : 'logo'}>
      <Mark className="" />
      <span>
        <span className="logo-word">{company?.house_name || 'ZarSar'}</span>
        <span className="logo-tag" style={{ display: 'block' }}>{company?.tagline || 'Scent & Network'}</span>
      </span>
    </span>
  )
}

function Leaf({ className }) {
  return (
    <svg className={className} viewBox="0 0 220 260" fill="none" aria-hidden="true">
      <path d="M30 240 C70 180 80 120 150 40" stroke="#b89a62" strokeWidth="1.2" />
      <path d="M92 156 C70 140 60 110 78 86 C100 112 112 136 92 156Z" stroke="#b89a62" />
      <path d="M118 128 C150 116 176 90 184 58 C150 78 128 100 118 128Z" stroke="#b89a62" />
      <path d="M78 188 C48 176 28 150 36 122 C62 146 80 168 78 188Z" stroke="#b89a62" />
      <path d="M132 96 C156 70 196 62 210 30 C176 52 150 74 132 96Z" stroke="#b89a62" />
    </svg>
  )
}

export function Botanicals() {
  return (
    <div className="botanicals" aria-hidden="true">
      <Leaf className="leaf leaf-a" />
      <Leaf className="leaf leaf-b" />
      <Leaf className="leaf leaf-c" />
      <Leaf className="leaf leaf-d" />
    </div>
  )
}

export function Bottle({ square = false }) {
  const raw = useId().replace(/:/g, '')
  if (square) {
    return (
      <svg className="bottle" viewBox="0 0 160 230" aria-hidden="true">
        <defs>
          <linearGradient id={`${raw}-cap`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff4d4" />
            <stop offset="1" stopColor="#8a642c" />
          </linearGradient>
          <linearGradient id={`${raw}-glass`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#3a342c" />
            <stop offset=".45" stopColor="#120f0c" />
            <stop offset="1" stopColor="#2a241c" />
          </linearGradient>
          <linearGradient id={`${raw}-mark`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff6df" />
            <stop offset="1" stopColor="#c4923f" />
          </linearGradient>
        </defs>
        <rect x="58" y="8" width="44" height="22" rx="4" fill={`url(#${raw}-cap)`} />
        <rect x="70" y="28" width="20" height="16" fill={`url(#${raw}-cap)`} />
        <rect x="28" y="46" width="104" height="168" rx="10" fill={`url(#${raw}-glass)`} stroke="#d4b06a" strokeWidth="2" />
        <path d="M46 70 h10" stroke="#fff6df" strokeOpacity=".45" strokeWidth="3" strokeLinecap="round" />
        <text x="80" y="148" textAnchor="middle" fontFamily="Cinzel, serif" fontSize="42" fill={`url(#${raw}-mark)`}>Z</text>
      </svg>
    )
  }
  return (
    <svg className="bottle" viewBox="0 0 200 320" aria-hidden="true">
      <defs>
        <linearGradient id={`${raw}-cap`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f8ecc8" />
          <stop offset="1" stopColor="#8a642c" />
        </linearGradient>
        <linearGradient id={`${raw}-glass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity=".62" />
          <stop offset=".45" stopColor="#d7c4a2" stopOpacity=".16" />
          <stop offset="1" stopColor="#1a140c" stopOpacity=".25" />
        </linearGradient>
        <linearGradient id={`${raw}-juice`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f0d48a" />
          <stop offset="1" stopColor="#6d4c22" />
        </linearGradient>
      </defs>
      <rect x="82" y="18" width="36" height="26" rx="4" fill={`url(#${raw}-cap)`} />
      <rect x="90" y="44" width="20" height="18" fill={`url(#${raw}-cap)`} />
      <path d="M88 62 h24 v26 h-24z" fill={`url(#${raw}-glass)`} stroke="#c6a56a" />
      <path d="M88 88 C88 88 66 102 62 126 V248 C62 272 78 286 100 286 C122 286 138 272 138 248 V126 C134 102 112 88 112 88 Z" fill={`url(#${raw}-glass)`} stroke="#b89455" />
      <path d="M68 168 H132 V246 C132 266 120 278 100 278 C80 278 68 266 68 246 Z" fill={`url(#${raw}-juice)`} opacity=".9" />
      <path d="M78 116 C76 160 76 210 82 246" stroke="#fff" strokeOpacity=".55" fill="none" strokeWidth="3" strokeLinecap="round" />
      <text x="100" y="214" textAnchor="middle" fontFamily="Cinzel, serif" fontSize="16" fill="#f8ecc8">ZS</text>
    </svg>
  )
}

export function ReviewMark() {
  const raw = useId().replace(/:/g, '')
  return (
    <svg className="breathe" viewBox="0 0 120 120" width="112" height="112" aria-hidden="true">
      <defs>{goldGradient(raw)}</defs>
      <circle cx="52" cy="52" r="30" fill="none" stroke={`url(#${raw})`} strokeWidth="6" />
      <circle cx="52" cy="52" r="3.5" fill={`url(#${raw})`} />
      <path d="M52 34 v18 l12 8" fill="none" stroke={`url(#${raw})`} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M74 74 l24 24" stroke={`url(#${raw})`} strokeWidth="8" strokeLinecap="round" />
    </svg>
  )
}

export function WhatsAppGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
      <path fill="#fff" d="M12.04 2C6.58 2 2.15 6.4 2.15 11.83c0 1.74.46 3.44 1.34 4.94L2 22l5.39-1.4a10.1 10.1 0 0 0 4.65 1.12h.01c5.46 0 9.89-4.4 9.89-9.84C21.94 6.4 17.5 2 12.04 2zm5.76 14.09c-.24.68-1.4 1.3-1.94 1.38-.5.08-1.12.11-1.81-.11-.42-.14-.95-.31-1.64-.6-2.88-1.24-4.76-4.14-4.9-4.33-.14-.19-1.16-1.54-1.16-2.94 0-1.4.73-2.09 1-2.37.24-.28.64-.41.85-.41.21 0 .42 0 .6.01.19.01.45-.07.7.53.26.64.87 2.2.95 2.36.08.16.13.35.03.56-.1.21-.15.34-.3.52-.15.18-.31.4-.44.54-.15.15-.3.31-.13.6.17.29.76 1.25 1.63 2.02 1.12 1 2.06 1.31 2.35 1.46.29.15.46.12.63-.08.17-.19.73-.85.92-1.14.19-.29.39-.24.64-.14.26.1 1.64.77 1.92.91.28.14.47.21.54.33.07.12.07.69-.17 1.37z" />
    </svg>
  )
}

export function FrameIcon({ children }) {
  return <div className="frame-icon">{children}</div>
}

export function Aside({ kicker, title, text }) {
  return (
    <aside className="atelier-aside">
      <Bottle />
      <p className="page-kicker">{kicker}</p>
      <h2 className="aside-title">{title}</h2>
      <p className="aside-copy">{text}</p>
    </aside>
  )
}
