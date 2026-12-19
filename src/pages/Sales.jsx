import { useEffect, useState } from 'react'
import api from '../api'
import { Shell } from '../components/Layout'
import { errorText, formatDate, pkr } from '../utils'

export default function Sales() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/sales/').then((response) => setData(response.data)).catch((err) => setError(errorText(err)))
  }, [])

  return (
    <Shell title="Sales history" nav>
      <h1 className="page-title">Sales History</h1>
      {error && <p className="form-error">{error}</p>}
      {data && (
        <>
          <article className="stat-card" style={{ marginBottom: 16 }}>
            <span>Total Commission from Sales</span>
            <strong>{pkr(data.total_earned)}</strong>
            <em>{data.count} recent record{data.count === 1 ? '' : 's'}</em>
          </article>
          {data.results.length === 0 && <p className="center">Verified referral sales will appear here.</p>}
          {data.results.map((sale) => (
            <article className="sale-row" key={sale.id}>
              <div>
                <strong>{sale.buyer_name}</strong>
                <span>{sale.buyer_city} · {sale.product_name} · {formatDate(sale.created_at)}</span>
              </div>
              <div>
                <b>{pkr(sale.commission, 0)}</b>
                <small>on {pkr(sale.order_amount, 0)}</small>
              </div>
            </article>
          ))}
        </>
      )}
    </Shell>
  )
}
