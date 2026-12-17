import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import api from '../api'
import logoUrl from '../assets/logo.png'
import { Shell } from '../components/Layout'
import { errorText, pkr } from '../utils'

const DUST = [
  [12, 18, 2, 0], [78, 14, 1.6, 1.2], [86, 46, 2.2, .5], [18, 62, 1.4, 1.7],
  [48, 12, 1.2, .8], [64, 72, 1.8, 2.2], [28, 40, 1, 1.5], [90, 28, 1.5, .3],
]

const BRANDS = {
  facebook: 'Facebook',
  snapchat: 'Snapchat',
  tiktok: 'TikTok',
}

function YouTubeMark() {
  return (
    <svg viewBox="0 0 128 90" aria-hidden="true">
      <rect width="128" height="90" rx="22" fill="#ff0033" />
      <path d="M52 26 L90 45 L52 64 Z" fill="#fff" />
    </svg>
  )
}

function BrandMark({ code }) {
  if (code === 'facebook') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#fff" d="M14.5 8.5V6.8c0-.7.5-1 1.2-1H17V3h-2.1C12.2 3 11 4.4 11 6.6v1.9H9v2.8h2V21h3.5v-9.7h2.3l.4-2.8h-2.7z" />
      </svg>
    )
  }
  if (code === 'snapchat') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#111" d="M12 3c2.2 0 3.6 1.6 3.6 3.9 0 1 .2 1.7.5 2.2.3.1.8.2 1.3.4.6.2.7.6.5 1-.4.7-1.2.9-1.7 1.1-.2.1-.3.3-.2.6.2.7.8 1.2 1.5 1.5.4.2.5.5.3.8-.5.7-1.6.8-2.3.6-.3-.1-.6 0-.8.2-.5.6-1.3 1-2.7 1s-2.2-.4-2.7-1c-.2-.2-.5-.3-.8-.2-.7.2-1.8.1-2.3-.6-.2-.3-.1-.6.3-.8.7-.3 1.3-.8 1.5-1.5.1-.3 0-.5-.2-.6-.5-.2-1.3-.4-1.7-1.1-.2-.4-.1-.8.5-1 .5-.2 1-.3 1.3-.4.3-.5.5-1.2.5-2.2C8.4 4.6 9.8 3 12 3z" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#25f4ee" d="M14 4v9.2a3.2 3.2 0 1 1-2.2-3V7.2A6.2 6.2 0 0 0 16.2 12V4z" />
      <path fill="#fe2c55" d="M15.2 4.6v8.4a3.2 3.2 0 1 1-2.2-3V8a5.6 5.6 0 0 0 4.2 3.2V4.6z" />
    </svg>
  )
}

export default function Tasks() {
  const [pack, setPack] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(null)

  useEffect(() => {
    api.get('/tasks/').then((response) => setPack(response.data)).catch((err) => setError(errorText(err)))
  }, [])

  async function complete(id) {
    setBusy(id)
    setError('')
    try {
      const { data } = await api.post(`/tasks/${id}/complete/`)
      setPack(data)
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(null)
    }
  }

  const tasks = pack?.tasks || []
  const youtube = tasks.find((task) => task.code === 'youtube')
  const rest = tasks.filter((task) => task.code !== 'youtube')
  const done = tasks.filter((task) => task.completed).length
  const total = tasks.length

  return (
    <Shell title="ZarSar Promotion" nav stage>
      <section className="promo-stage">
        <div className="promo-grain" aria-hidden="true" />
        <div className="promo-spot" aria-hidden="true" />
        {DUST.map(([left, top, size, delay], index) => (
          <span
            key={index}
            className="promo-dust"
            style={{ left: `${left}%`, top: `${top}%`, width: size, height: size, animationDelay: `${delay}s` }}
          />
        ))}
        <div className="promo-logo">
          <img src={logoUrl} alt="ZarSar" />
          <span className="promo-sheen" style={{ WebkitMaskImage: `url(${logoUrl})`, maskImage: `url(${logoUrl})` }} />
        </div>
        <button
          className={['yt-btn', youtube?.completed ? 'is-done' : '', busy === youtube?.id ? 'is-busy' : ''].filter(Boolean).join(' ')}
          type="button"
          disabled={!youtube || youtube.completed || !pack?.open || busy === youtube?.id}
          onClick={() => youtube && complete(youtube.id)}
          aria-label={youtube?.completed ? 'YouTube task done' : 'Mark the YouTube task done'}
        >
          <YouTubeMark />
        </button>
        {youtube?.link && !youtube?.completed && (
          <a className="yt-link" href={youtube.link} target="_blank" rel="noreferrer">
            Watch on YouTube ↗
          </a>
        )}
        {rest.length > 0 && (
          <div className="brand-cards">
            {rest.map((task, index) => (
              <div
                key={task.id}
                className={['brand-card', `brand-${task.code || 'plain'}`, task.completed ? 'is-done' : ''].filter(Boolean).join(' ')}
                style={{ animationDelay: `${0.4 + index * 0.15}s` }}
              >
                <span className="brand-card-icon">
                  {task.completed ? <Check size={26} /> : <BrandMark code={task.code} />}
                </span>
                <div className="brand-card-body">
                  <strong>{BRANDS[task.code] || task.title}</strong>
                  {task.detail && <p>{task.detail}</p>}
                  {task.link && !task.completed && (
                    <a
                      className="brand-card-link"
                      href={task.link}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open link ↗
                    </a>
                  )}
                </div>
                <button
                  className="brand-card-btn"
                  type="button"
                  disabled={!pack?.open || task.completed || busy === task.id}
                  onClick={() => complete(task.id)}
                >
                  {task.completed ? 'Done' : busy === task.id ? '…' : 'Mark'}
                </button>
              </div>
            ))}
          </div>
        )}
        {error && <p className="form-error">{error}</p>}
        {pack && (
          <p className="promo-note">
            {pack.rank_label} · {pack.open ? `${pack.days_left} days left` : 'Task period ended'} · {done} of {total}
            {pack.paid_today ? ' · paid today' : ` · ${pkr(pack.daily_amount, 0)} when all are done`}
          </p>
        )}
      </section>
    </Shell>
  )
}
