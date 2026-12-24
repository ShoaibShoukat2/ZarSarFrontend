import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Logo } from '../components/visuals'
import { useAuth } from '../context/AuthContext'
import { homeFor } from '../utils'

const DUST = [
  [16, 28, 2, 0], [74, 22, 1.5, 1.1], [82, 64, 2.2, .4], [22, 70, 1.4, 1.8],
  [48, 18, 1.2, .7], [60, 78, 1.8, 2.1], [30, 46, 1, 1.4], [88, 40, 1.6, .2],
  [10, 54, 1.3, 2.4], [68, 36, 1.1, 1.6],
]

export default function Splash() {
  const navigate = useNavigate()
  const { user, loading } = useAuth()

  useEffect(() => {
    document.title = 'ZarSar · Scent & Network'
  }, [])

  useEffect(() => {
    if (loading) return undefined
    const delay = user ? 900 : 2400
    const timer = setTimeout(() => {
      if (user) {
        navigate(homeFor(user), { replace: true })
      } else {
        // Referral code saved? → shop (signup flow)
        // Direct visitor → login
        const hasRef = !!localStorage.getItem('zarsar_ref')
        navigate(hasRef ? '/shop' : '/login', { replace: true })
      }
    }, delay)
    return () => clearTimeout(timer)
  }, [loading, user, navigate])

  function enter() {
    if (!loading) {
      if (user) {
        navigate(homeFor(user), { replace: true })
      } else {
        const hasRef = !!localStorage.getItem('zarsar_ref')
        navigate(hasRef ? '/shop' : '/login', { replace: true })
      }
    }
  }

  return (
    <button className="splash" type="button" onClick={enter}>
      <div className="spotlight" />
      {DUST.map(([left, top, size, delay], index) => (
        <span
          key={index}
          className="dust"
          style={{ left: `${left}%`, top: `${top}%`, width: size, height: size, animationDelay: `${delay}s` }}
        />
      ))}
      <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}>
        <Logo size="lg" />
      </motion.div>
      <motion.span className="enter" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }}>
        Tap to enter
      </motion.span>
    </button>
  )
}
