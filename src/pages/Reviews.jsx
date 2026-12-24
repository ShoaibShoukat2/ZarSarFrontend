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
  const [mine, setMine]       = useState(undefined) // undefined = loading
  const [rating, setRating]   = useState(5)
  const [body, setBody]       = useState('')
  const [error, setError]     = useState('')
  const [note, setNote]       = useState('')
  const [busy, setBusy]       = useState(false)
  const [writing, setWriting] = useState(false)   // "Write new review" after approved

  useEffect(() => {
    api.get('/reviews/mine/')
      .then((response) => {
        const review = response.data.review || null
        setMine(review)
        if (review?.status === 'rejected') {
          setRating(review.rating || 5)
          setBody(review.body || '')
        }
      })
      .catch(() => setMine(null))
  }, [])

  // Form is shown when:
  // 1. No review yet
  // 2. Previous review was rejected (edit & resubmit)
  // 3. Approved but user clicked "Write New Review"
  const showForm = mine === null
    || mine?.status === 'rejected'
    || (mine?.status === 'approved' && writing)

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setNote('')
    try {
      const { data } = await api.post('/reviews/mine/', { rating, body })
      setMine(data.review)
      setBody('')
      setRating(5)
      setWriting(false)
      setNote('Review sent. It will appear publicly once the house approves it.')
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  function startNew() {
    setBody('')
    setRating(5)
    setError('')
    setNote('')
    setWriting(true)
  }

  return (
    <Shell title="Reviews" nav>
      <h1 className="page-title">Reviews</h1>
      <p className="lede">Share your experience. The house reviews each submission before it goes live.</p>

      {error && <p className="form-error">{error}</p>}
      {note  && <p className="form-ok">{note}</p>}

      {/* ── Status banners ── */}
      {mine?.status === 'pending' && (
        <div className="review-status-box pending">
          <strong>Your Review is Pending</strong>
          <span>Your review has been submitted and is waiting for the house to approve it. You cannot submit another until this one is reviewed.</span>
        </div>
      )}

      {mine?.status === 'approved' && !writing && (
        <div className="review-status-box approved">
          <strong>Your review is live ✓</strong>
          <span>Thank you! Your review is visible to everyone. You can write a new one — it will replace this after the house approves it.</span>
          <button
            type="button"
            className="review-new-btn"
            onClick={startNew}
          >
            Write a new review
          </button>
        </div>
      )}

      {mine?.status === 'rejected' && (
        <div className="review-status-box rejected">
          <strong>Needs a rewrite</strong>
          <span>{mine.status_note || 'Please edit your review and send it again.'}</span>
        </div>
      )}

      {/* ── Review form ── */}
      {mine !== undefined && showForm && (
        <form className="narrow" onSubmit={submit} style={{ marginBottom: 28 }}>
          {writing && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <p className="house-label" style={{ margin: 0 }}>New review</p>
              <button type="button" className="ghost tiny" onClick={() => setWriting(false)}>Cancel</button>
            </div>
          )}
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
