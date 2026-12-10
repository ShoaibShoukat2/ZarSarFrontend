import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Shell } from '../components/Layout'
import { Aside, ReviewMark } from '../components/visuals'
import { useAuth } from '../context/AuthContext'
import { waLink } from '../utils'

export default function Review() {
  const { user, company } = useAuth()
  const [seen, setSeen] = useState(false)
  const rejected = user?.account_status === 'rejected'
  const chat = waLink(company)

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
          {rejected ? (
            <div className="stack-gap">
              <Link className="dark-btn" to="/payment">Submit again</Link>
              {chat && <a className="dark-btn" href={chat} target="_blank" rel="noreferrer">WhatsApp the house</a>}
            </div>
          ) : (
            <button className="dark-btn" type="button" onClick={() => setSeen(true)}>Okay, I understand</button>
          )}
          {seen && <p className="form-ok" role="status">We will message you on WhatsApp when the account is approved.</p>}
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
