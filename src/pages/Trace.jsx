import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'
import { Shell } from '../components/Layout'
import { DarkButton } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { errorText, formatDate, parcelNote, pkr } from '../utils'

export default function Trace() {
  const { user } = useAuth()
  const [orders, setOrders] = useState(null)
  const [current, setCurrent] = useState(null)
  const [parcel, setParcel] = useState(null)
  const [error, setError] = useState('')
  const [refreshing, setRefreshing] = useState(false)
  const [confirming, setConfirming] = useState(false)

  function loadParcel(refresh = false) {
    return api.get('/parcel/', { params: refresh ? { refresh: 1 } : {} }).then((response) => setParcel(response.data))
  }

  useEffect(() => {
    api.get('/orders/')
      .then((response) => {
        setOrders(response.data)
        setCurrent(response.data[0] || null)
      })
      .catch((err) => setError(errorText(err)))
    loadParcel(true).catch((err) => setError(errorText(err)))
  }, [])

  useEffect(() => {
    if (!parcel?.tracking_open || !parcel.tracking_id || parcel.delivered) return undefined
    const timer = window.setInterval(() => {
      loadParcel(true).catch(() => {})
    }, 90000)
    return () => window.clearInterval(timer)
  }, [parcel?.tracking_open, parcel?.tracking_id, parcel?.delivered])

  async function confirmReceipt() {
    setConfirming(true)
    try {
      const { data } = await api.post('/parcel/')
      setParcel(data)
    } catch (err) {
      setError(errorText(err))
    } finally {
      setConfirming(false)
    }
  }

  async function refreshParcel() {
    setRefreshing(true)
    try {
      await loadParcel(true)
    } catch (err) {
      setError(errorText(err))
    } finally {
      setRefreshing(false)
    }
  }

  return (
    <Shell title="Trace order" nav={user.account_status === 'approved'}>
      <h1 className="page-title">Trace Order</h1>
      <div className="narrow">
        {error && <p className="form-error">{error}</p>}
        {parcel?.tracking_open && (
          <article className="stat-card parcel-card">
            <span>Track Parcel</span>
            {parcel.tracking_id ? (
              <>
                <strong>{parcel.tracking_id}</strong>
                <em>{[parcel.courier_label, parcel.status].filter(Boolean).join(' · ')}</em>
                {parcel.location && <p className="parcel-note">Location: {parcel.location}</p>}
                {parcelNote(parcel.note) && <p className="parcel-note">{parcelNote(parcel.note)}</p>}
                {parcel.delivered ? (
                  <DarkButton type="button" onClick={confirmReceipt} loading={confirming}>
                    Parcel Delivered – Confirm Receipt
                  </DarkButton>
                ) : (
                  <div className="parcel-actions">
                    <button type="button" className="text-btn" onClick={refreshParcel} disabled={refreshing}>
                      {refreshing ? 'Checking courier…' : 'Refresh status'}
                    </button>
                    {parcel.tracking_url && <a className="text-btn" href={parcel.tracking_url} target="_blank" rel="noreferrer">Open courier page</a>}
                  </div>
                )}
                {parcel.history?.length > 0 && (
                  <ol className="timeline">
                    {parcel.history.map((step, index) => (
                      <li key={`${step.status}-${step.happened_at || index}`} className={index === 0 ? 'current' : 'done'}>
                        <h3>{step.status}</h3>
                        <p>
                          {[step.location, step.detail].filter(Boolean).join(' · ')}
                          {step.happened_at ? `${step.location || step.detail ? ' · ' : ''}${formatDate(step.happened_at)}` : ''}
                        </p>
                      </li>
                    ))}
                  </ol>
                )}
              </>
            ) : (
              <em>Your tracking ID will appear here once the house books the parcel.</em>
            )}
          </article>
        )}
        {orders && orders.length === 0 && (
          <div className="center">
            <p>No orders yet.</p>
            <Link className="dark-btn" to="/shop">Choose a bottle</Link>
          </div>
        )}
        {orders?.length > 1 && (
          <div className="pick-row">
            {orders.map((order) => (
              <button key={order.id} type="button" className={current?.id === order.id ? 'pick on' : 'pick'} onClick={() => setCurrent(order)}>
                {order.tracking_code}
              </button>
            ))}
          </div>
        )}
        {current && (
          <>
            <article className="stat-card">
              <span>Tracking</span>
              <strong>{current.tracking_code}</strong>
              <em>{current.product_name} · {current.volume_ml}ML · {pkr(current.amount, 0)}</em>
            </article>
            <p className="lede" style={{ maxWidth: 420 }}>
              {current.status_label} · placed {formatDate(current.created_at)}
              <br />
              {current.shipping_name}, {current.shipping_address}
              {current.shipping_city && !current.shipping_address.toLowerCase().includes(current.shipping_city.toLowerCase()) ? `, ${current.shipping_city}` : ''}
            </p>
            <ol className="timeline">
              {current.steps.map((step) => (
                <li key={step.title} className={step.state}>
                  <h3>{step.title}</h3>
                  <p>{step.detail}</p>
                </li>
              ))}
            </ol>
          </>
        )}
      </div>
    </Shell>
  )
}
