import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'
import { Shell } from '../components/Layout'
import { useAuth } from '../context/AuthContext'
import { errorText, formatDate, pkr } from '../utils'

export default function Trace() {
  const { user } = useAuth()
  const [orders, setOrders] = useState(null)
  const [current, setCurrent] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/orders/')
      .then((response) => {
        setOrders(response.data)
        setCurrent(response.data[0] || null)
      })
      .catch((err) => setError(errorText(err)))
  }, [])

  return (
    <Shell title="Trace order" nav={user.account_status === 'approved'}>
      <h1 className="page-title">Trace Order</h1>
      <div className="narrow">
        {error && <p className="form-error">{error}</p>}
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
