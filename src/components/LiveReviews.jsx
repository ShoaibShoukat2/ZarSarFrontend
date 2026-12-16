import { useEffect, useState } from 'react'
import { BadgeCheck, Crown, Star } from 'lucide-react'
import api from '../api'
import { Bottle } from './visuals'

function ago(iso) {
  if (!iso) return ''
  const then = new Date(iso).getTime()
  if (Number.isNaN(then)) return ''
  const mins = Math.max(0, Math.round((Date.now() - then) / 60000))
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.round(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.round(hours / 24)
  if (days < 30) return `${days}d ago`
  return `${Math.round(days / 30)}mo ago`
}

function initials(name) {
  const parts = String(name || 'M').trim().split(/\s+/).slice(0, 2)
  return parts.map((part) => part[0] || '').join('').toUpperCase()
}

export default function LiveReviews() {
  const [rows, setRows] = useState(null)

  useEffect(() => {
    let live = true
    api.get('/reviews/')
      .then((response) => { if (live) setRows(response.data) })
      .catch(() => { if (live) setRows([]) })
    return () => { live = false }
  }, [])

  const count = rows?.length || 0
  const ticker = count
    ? `${count} happy customer${count === 1 ? '' : 's'} shared a review`
    : 'Approved reviews show here'

  return (
    <section className="live-reviews" aria-label="Live reviews">
      <header>
        <h2>
          <span className="live-star" aria-hidden="true"><Star size={14} fill="currentColor" /></span>
          Live Reviews
        </h2>
        <span className="real-badge"><Crown size={13} /> Real Customers</span>
      </header>
      {rows?.length === 0 && <p className="live-empty">Reviews appear here after the house approves them.</p>}
      <div className="live-list">
        {rows?.map((row, index) => (
          <article className="live-row" key={row.id}>
            <span className="live-ava" aria-hidden="true">{initials(row.member_name)}</span>
            <div className="live-copy">
              <div className="live-top">
                <strong>
                  {row.member_name}
                  <BadgeCheck size={15} aria-label="Approved" />
                </strong>
                <time dateTime={row.created_at}>{ago(row.created_at)}</time>
              </div>
              <p>{row.body}</p>
            </div>
            {index === 0 && (
              <span className="live-bottle" aria-hidden="true">
                <Bottle square />
              </span>
            )}
          </article>
        ))}
      </div>
      <footer>
        <i className="live-dot" aria-hidden="true" />
        <span>Live</span>
        <b aria-hidden="true">|</b>
        <em>{ticker}</em>
      </footer>
    </section>
  )
}
