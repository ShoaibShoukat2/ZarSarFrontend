import { useEffect, useState } from 'react'
import { Star } from 'lucide-react'
import api from '../api'
import LiveReviews from '../components/LiveReviews'
import { Shell } from '../components/Layout'
import { DarkButton, Field } from '../components/ui'
import { errorText } from '../utils'

function Stars({ value, onPick, size = 18 }) {
  return (
    <span className="star-row">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          className={n <= value ? 'star on' : 'star'}
          onClick={onPick ? () => onPick(n) : undefined}
          disabled={!onPick}
          aria-label={`${n} star${n === 1 ? '' : 's'}`}
        >
          <Star size={size} fill={n <= value ? 'currentColor' : 'none'} />
        </button>
      ))}
    </span>
  )
}

export default function Reviews() {
  const [mine, setMine] = useState(undefined)   // undefined = still loading
  const [rating, setRating] = useState(5)
  const [body, setBody] = useState('')
  const [error, setError] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api.get('/reviews/mine/')
      .then((response) => {
        const review = response.data.review || null
        setMine(review)
        // Pre-fill form if rejected so member can rewrite easily
        if (review?.status === 'rejected') {
          setRating(review.rating || 5)
          setBody(review.body || '')
        }
      })
      .catch(() => setMine(null))
  }, [])

  // Show form only if: no review yet, OR the previous one was rejected
  const canWrite = mine === null || mine?.status === 'rejected'

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setNote('')
    try {
      const { data } = await api.post('/reviews/mine/', { rating, body })
      setMine(data.review)
      setBody('')
      setNote('Review sent. It will appear here once the house approves it.')
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Shell title="Reviews" nav>
      <h1 className="page-title">Reviews</h1>
      <p className="lede">Share your experience. The house reviews each submission before it goes live.</p>

      {error && <p className="form-error">{error}</p>}
      {note && <p className="form-ok">{note}</p>}

      {mine?.status === 'pending' && (
        <div className="review-status-box pending">
          <strong>Waiting for approval</strong>
          <span>Your review is with the house. It will appear publicly once approved.</span>
        </div>
      )}
      {mine?.status === 'approved' && (
        <div className="review-status-box approved">
          <strong>Your review is live</strong>
          <span>Thank you! You can submit a new one anytime — it replaces this after the house approves it.</span>
        </div>
      )}
      {mine?.status === 'rejected' && (
        <div className="review-status-box rejected">
          <strong>Needs a rewrite</strong>
          <span>{mine.status_note || 'Please edit your review and send it again.'}</span>
        </div>
      )}

      {/* Show form only when allowed */}
      {mine !== undefined && canWrite && (
        <form className="narrow" onSubmit={submit} style={{ marginBottom: 28 }}>
          <p className="house-label" style={{ marginBottom: 6 }}>Your rating</p>
          <Stars value={rating} onPick={setRating} size={22} />
          <Field
            as="textarea"
            rows={4}
            placeholder="How does the bottle wear? Share your experience…"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            required
          />
          <DarkButton type="submit" loading={busy}>
            {mine?.status === 'rejected' ? 'Resubmit review' : 'Send for approval'}
          </DarkButton>
        </form>
      )}

      <LiveReviews />
    </Shell>
  )
}
