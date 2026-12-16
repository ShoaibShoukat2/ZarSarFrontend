import { useEffect, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { CountUp } from '../../components/ui'
import api from '../../api'
import { errorText, formatDate, pkr } from '../../utils'
import { StatusPill } from './shared'

export default function Overview() {
  const { refresh } = useOutletContext()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/admin/overview/')
      .then((response) => setData(response.data))
      .catch((err) => setError(errorText(err)))
  }, [])

  const stats = data?.stats
  const cards = stats ? [
    ['Members', stats.members, `/admin/members`, `${stats.approved_members} approved`],
    ['In review', stats.pending_review, `/admin/members`, `${stats.pending_payment} awaiting payment`],
    ['Orders', stats.orders, `/admin/orders`, `${stats.orders_packing} packing`],
    ['Payments due', stats.pending_payments, `/admin/payments`, 'Receipts to verify'],
    ['Withdrawals', stats.pending_withdrawals, `/admin/withdrawals`, 'Pocket requests'],
    ['House revenue', stats.revenue, `/admin/orders`, 'Verified + packing'],
    ['Commissions', stats.commission_paid, `/admin/sales`, 'Paid to members'],
    ['Wallet float', stats.wallet_float, `/admin/wallets`, 'Current balances'],
    ['Approved today', stats.approved_today, `/admin/dispatch`, 'Add tracking IDs'],
    ['Inventory low', stats.low_stock, `/admin/inventory`, 'Bottles at or below alert'],
    ['Reviews waiting', stats.pending_reviews, `/admin/reviews`, 'Publish member reviews'],
  ] : []

  return (
    <section>
      <p className="page-kicker">ZarSar</p>
      <h1 className="page-title" style={{ textAlign: 'left' }}>House desk</h1>
      <p className="lede" style={{ textAlign: 'left', maxWidth: 520, marginLeft: 0 }}>
        Operate members, bottles, payments, pockets, and the atelier from one desk.
      </p>
      {error && <p className="form-error">{error}</p>}
      {!data ? <div className="skeleton house-skel" /> : (
        <>
          <div className="house-stats">
            {cards.map(([label, value, to, hint]) => (
              <Link to={to} className="stat-card house-stat" key={label}>
                <span>{label}</span>
                <strong>{String(label).includes('revenue') || String(label).includes('Commissions') || String(label).includes('float')
                  ? <CountUp value={value} />
                  : value}
                </strong>
                <em>{hint}</em>
              </Link>
            ))}
          </div>
          <div className="house-split">
            <article className="house-panel">
              <h2>Payments waiting</h2>
              {data.pending_payments.length === 0 && <p className="house-empty">No receipts in the queue.</p>}
              {data.pending_payments.map((row) => (
                <Link to="/admin/payments" className="house-line" key={row.id}>
                  <div>
                    <strong>{row.member_name || row.member_email}</strong>
                    <span>{row.transaction_id} · {row.product_name} · {pkr(row.amount, 0)}</span>
                  </div>
                  <StatusPill value={row.status} />
                </Link>
              ))}
            </article>
            <article className="house-panel">
              <h2>Withdrawals waiting</h2>
              {data.pending_withdrawals.length === 0 && <p className="house-empty">No pocket requests.</p>}
              {data.pending_withdrawals.map((row) => (
                <Link to="/admin/withdrawals" className="house-line" key={row.id}>
                  <div>
                    <strong>{row.user_name || row.user_email}</strong>
                    <span>{pkr(row.amount, 0)} · {row.bank_name}</span>
                  </div>
                  <StatusPill value={row.status} />
                </Link>
              ))}
            </article>
          </div>
          <article className="house-panel" style={{ marginBottom: 16 }}>
            <h2>Today approved</h2>
            {data.today_approved.length === 0 && <p className="house-empty">No accounts were approved today.</p>}
            {data.today_approved.map((row) => (
              <Link to="/admin/dispatch" className="house-line" key={row.id}>
                <div>
                  <strong>{row.full_name || row.email}</strong>
                  <span>{row.city || '—'} · {row.parcel_tracking_id || 'Tracking ID not saved'}</span>
                </div>
                <StatusPill value={row.parcel_status || 'approved'} />
              </Link>
            ))}
          </article>
          <div className="house-split">
            <article className="house-panel">
              <h2>Latest orders</h2>
              {data.recent_orders.map((row) => (
                <Link to="/admin/orders" className="house-line" key={row.id}>
                  <div>
                    <strong>{row.tracking_code}</strong>
                    <span>{row.user_name} · {row.product_name} · {formatDate(row.created_at)}</span>
                  </div>
                  <StatusPill value={row.status} />
                </Link>
              ))}
            </article>
            <article className="house-panel">
              <h2>Latest members</h2>
              {data.recent_members.map((row) => (
                <Link to="/admin/members" className="house-line" key={row.id}>
                  <div>
                    <strong>{row.full_name || row.email}</strong>
                    <span>{row.city || '—'} · {row.referral_code}</span>
                  </div>
                  <StatusPill value={row.account_status} />
                </Link>
              ))}
            </article>
          </div>
        </>
      )}
    </section>
  )
}
