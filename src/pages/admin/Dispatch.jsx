import { useEffect, useState } from 'react'
import api from '../../api'
import { DarkButton, Field } from '../../components/ui'
import { errorText } from '../../utils'
import { StatusPill } from './shared'

function clock(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
}

function DispatchCard({ row, couriers, onSaved }) {
  const [tracking, setTracking] = useState(row.parcel_tracking_id || '')
  const [courier, setCourier] = useState(row.courier || 'tcs')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function save(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const { data } = await api.patch(`/admin/dispatch/${row.id}/`, {
        parcel_tracking_id: tracking.trim(),
        courier,
      })
      onSaved(data)
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <article className="house-panel dispatch-card">
      <h2>{row.full_name || row.email}</h2>
      <p className="dispatch-meta">
        {row.phone || 'No phone'} · {row.city || 'No city'}
        {row.tier_name ? ` · ${row.tier_name}` : ''} · approved {clock(row.approved_at)}
      </p>
      <form className="dispatch-form" onSubmit={save}>
        <label>
          <span className="house-label">Courier</span>
          <select className="house-filter" value={courier} onChange={(event) => setCourier(event.target.value)}>
            {couriers.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </label>
        <div>
          <span className="house-label">Tracking ID</span>
          <Field
            value={tracking}
            onChange={(event) => setTracking(event.target.value)}
            placeholder="Courier tracking ID"
            aria-label={`Tracking ID for ${row.full_name || row.email}`}
          />
        </div>
        <DarkButton type="submit" loading={busy}>{tracking.trim() ? 'Save tracking ID' : 'Clear tracking ID'}</DarkButton>
      </form>
      {error && <p className="form-error">{error}</p>}
      {(row.parcel_status || row.parcel_location || row.parcel_sync_note || row.parcel_confirmed_at) && (
        <div className="dispatch-status">
          {row.parcel_status && <StatusPill value={row.parcel_status} />}
          {row.parcel_location && <p className="muted">Location: {row.parcel_location}</p>}
          {row.parcel_confirmed_at && <p className="muted">Receipt confirmed</p>}
          {row.parcel_sync_note && !row.parcel_confirmed_at && <p className="muted">{row.parcel_sync_note}</p>}
        </div>
      )}
    </article>
  )
}

export default function Dispatch() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api.get('/admin/dispatch/')
      .then((response) => setData(response.data))
      .catch((err) => setError(errorText(err)))
  }, [])

  async function refreshAll() {
    setBusy(true)
    setError('')
    try {
      const { data: next } = await api.post('/admin/dispatch/')
      setData(next)
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  function replace(row) {
    setData((current) => ({
      ...current,
      users: current.users.map((item) => (item.id === row.id ? row : item)),
    }))
  }

  return (
    <section>
      <p className="page-kicker">Dispatch</p>
      <h1 className="page-title" style={{ textAlign: 'left' }}>Today approved</h1>
      <p className="lede" style={{ textAlign: 'left', maxWidth: 560, marginLeft: 0 }}>
        Every account approved today is listed here. Save the courier tracking ID and the member sees it immediately. Status then updates from the courier: Booked, In Transit, Out for Delivery, and Delivered.
      </p>
      {error && <p className="form-error">{error}</p>}
      <div className="house-toolbar">
        <button type="button" className="house-add" onClick={refreshAll} disabled={busy || !data}>Refresh courier statuses</button>
      </div>
      {!data ? <div className="skeleton house-skel" /> : data.users.length === 0 ? (
        <p className="house-empty">No accounts were approved today.</p>
      ) : (
        <div className="dispatch-list">
          {data.users.map((row) => (
            <DispatchCard key={`${row.id}-${row.parcel_checked_at || ''}-${row.parcel_confirmed_at || ''}`} row={row} couriers={data.couriers} onSaved={replace} />
          ))}
        </div>
      )}
      {data?.deliveries?.length > 0 && (
        <article className="house-panel" style={{ marginTop: 16 }}>
          <h2>Delivery records</h2>
          {data.deliveries.map((row) => (
            <div className="house-line" key={row.id}>
              <div>
                <strong>{row.full_name || row.email}</strong>
                <span>{row.tracking_id} · {row.courier || 'Courier'}{row.location ? ` · ${row.location}` : ''}</span>
              </div>
              <StatusPill value="delivered" />
            </div>
          ))}
        </article>
      )}
    </section>
  )
}
