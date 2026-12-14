import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Shell } from '../components/Layout'
import { Aside, ReviewMark } from '../components/visuals'
import { DarkButton } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { waLink } from '../utils'

export default function Review() {
  const navigate = useNavigate()
  const { user, company, refreshUser, pendingNotice, setPendingNotice } = useAuth()
  const [busy, setBusy] = useState(false)
  const rejected = user?.account_status === 'rejected'
  const chat = waLink(company)

  async function openDashboard() {
    setBusy(true)
    try {
      const latest = await refreshUser()
      if (latest.account_status === 'approved') {
        setPendingNotice(false)
        navigate('/dashboard')
        return
      }
      if (latest.account_status === 'rejected') {
        setPendingNotice(false)
        return
      }
      setPendingNotice(true)
    } catch {
      setPendingNotice(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Shell title={rejected ? 'Payment needs attention' : 'Under review'}>
      <div className="split">
        <Aside
          kicker={rejected ? 'Needs attention' : 'In review'}
          title={rejected ? 'Send the receipt again.' : 'The house is looking.'}
          text={rejected
            ? 'The transfer could not be matched. A clearer screenshot is enough to continue.'
            : 'This usually takes a short while. You will be notified once the account is approved and the bottle is on its way.'}
        />
        <div className="narrow">
          <h1 className="page-title">{rejected ? 'Payment Not Verified' : 'Account & Payment Under Review'}</h1>
          <div className="review-copy">
            <ReviewMark />
            <h2>{rejected ? 'PLEASE RESUBMIT' : 'YOUR ACCOUNT IS UNDER REVIEW'}</h2>
            {rejected ? (
              <p>{user.status_note || 'We could not match this transfer. Please send a clearer screenshot.'}</p>
            ) : (
              <>
                <p>Our team is currently verifying your account details and payment.</p>
                <p>Once verified, your account will be approved, and your order will be dispatched.</p>
                <p>You will receive a notification upon approval.</p>
              </>
            )}
          </div>
          <DarkButton type="button" loading={busy} onClick={openDashboard}>Dashboard</DarkButton>
          {pendingNotice && !rejected && (
            <p className="form-ok" role="status">We will message you on WhatsApp when the account is approved.</p>
          )}
          {rejected && (
            <div className="stack-gap" style={{ marginTop: 12 }}>
              <Link className="dark-btn" to="/payment">Submit again</Link>
              {chat && <a className="dark-btn" href={chat} target="_blank" rel="noreferrer">WhatsApp the house</a>}
            </div>
          )}
          <p className="foot-links">
            <Link to="/profile">Edit details</Link>
            <span aria-hidden="true">·</span>
            <Link to="/trace">View submission</Link>
          </p>
        </div>
      </div>
    </Shell>
  )
}
