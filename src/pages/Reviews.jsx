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
  const [mine, setMine] = useState(null)
  const [rating, setRating] = useState(5)
  const [body, setBody] = useState('')
  const [error, setError] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api.get('/reviews/mine/').then((response) => setMine(response.data.review || null)).catch(() => {})
  }, [])

  const canWrite = !mine || mine.status !== 'pending'

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setNote('')
    try {
      const { data } = await api.post('/reviews/mine/', { rating, body })
      setMine(data.review)
      setBody('')
      setNote('Sent to the house. It will appear here after approval.')
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Shell title="Reviews" nav>
      <h1 className="page-title">Reviews</h1>
      <p className="lede">Approved members can share how the bottle wears. The house publishes what other members will see.</p>
      {error && <p className="form-error">{error}</p>}
      {note && <p className="form-ok">{note}</p>}

      {mine?.status === 'pending' && (
        <p className="form-ok">Your review is waiting for house approval.</p>
      )}
      {mine?.status === 'approved' && (
        <p className="form-ok">Your review is live. A new one replaces it after the house approves it.</p>
      )}
      {mine?.status === 'rejected' && (
        <p className="form-error">{mine.status_note || 'Please rewrite your review and send it again.'}</p>
      )}

      {canWrite && (
        <form className="narrow" onSubmit={submit} style={{ marginBottom: 28 }}>
          <p className="house-label">Your rating</p>
          <Stars value={rating} onPick={setRating} size={22} />
          <Field as="textarea" rows={4} placeholder="How does the bottle wear?" value={body} onChange={(event) => setBody(event.target.value)} required />
          <DarkButton type="submit" loading={busy}>Send for approval</DarkButton>
        </form>
      )}

      <LiveReviews />
    </Shell>
  )
}
