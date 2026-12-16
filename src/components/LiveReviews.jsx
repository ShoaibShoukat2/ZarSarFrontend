import { useEffect, useState } from 'react'
import { BadgeCheck, Crown, Star } from 'lucide-react'
import api, { mediaUrl } from '../api'
import { Bottle } from './visuals'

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
            <span className="live-ava" aria-hidden="true">
              {row.photo ? <img src={mediaUrl(row.photo)} alt="" /> : initials(row.member_name)}
            </span>
            <div className="live-copy">
              <div className="live-top">
                <strong>
                  {row.member_name}
                  <BadgeCheck size={15} aria-label="Approved" />
                </strong>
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
