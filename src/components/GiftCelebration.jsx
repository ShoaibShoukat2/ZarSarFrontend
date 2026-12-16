import { useEffect, useState } from 'react'
import { Gift } from 'lucide-react'
import api from '../api'
import { useAuth } from '../context/AuthContext'
import { errorText, pkr } from '../utils'

const LATER = 'zarsar_gift_later'

export default function GiftCelebration() {
  const { user, setUser } = useAuth()
  const gift = user?.pending_gift
  const [later, setLater] = useState(false)
  const [opened, setOpened] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setOpened(false)
    setError('')
    setLater(Boolean(gift) && sessionStorage.getItem(LATER) === String(gift.id))
  }, [gift])

  if (!gift || later) return null

  function hide() {
    sessionStorage.setItem(LATER, String(gift.id))
    setLater(true)
  }

  async function claim() {
    if (!opened || busy) return
    setBusy(true)
    setError('')
    try {
      const { data } = await api.post('/ranks/claim/')
      sessionStorage.removeItem(LATER)
      setUser(data)
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="gift-back" role="dialog" aria-label="Rank reward">
      <div className="gift-card">
        <p className="gift-kicker">Congratulations</p>
        <h2>You moved up</h2>
        <p className="gift-ranks">
          <span>{gift.previous_label}</span>
          <i>→</i>
          <strong>{gift.rank_label}</strong>
        </p>
        {!opened ? (
          <button type="button" className="gift-box" onClick={() => setOpened(true)} aria-label="Open gift">
            <Gift size={42} />
            <span>Open your gift</span>
          </button>
        ) : (
          <div className="gift-open">
            <strong>{pkr(gift.bonus, 0)}</strong>
            <p>This bonus is added to your wallet once.</p>
            {error && <p className="form-error">{error}</p>}
            <button type="button" className="dark-btn" disabled={busy} onClick={claim}>
              {busy ? 'Adding…' : 'Add to wallet'}
            </button>
          </div>
        )}
        <button type="button" className="gift-later" onClick={hide}>Later</button>
      </div>
    </div>
  )
}
