import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import api from '../../api'
import { errorText, pkr } from '../../utils'
import { useList } from './shared'

export default function Inventory() {
  const { refresh } = useOutletContext()
  const list = useList('/admin/inventory/')
  const [note, setNote] = useState('')
  const [inputs, setInputs] = useState({})

  async function setStock(row) {
    const val = inputs[row.id]
    if (val === '' || val === undefined) return
    list.setBusy(true)
    list.setError('')
    try {
      await api.patch(`/admin/inventory/${row.id}/`, { stock_qty: Number(val) })
      setNote(`${row.name} stock updated to ${val} bottles.`)
      setInputs((c) => ({ ...c, [row.id]: '' }))
      await list.load()
      refresh?.()
    } catch (err) {
      list.setError(errorText(err))
    } finally {
      list.setBusy(false)
    }
  }

  return (
    <section>
      <h1 className="page-title">Inventory</h1>
      <p className="lede" style={{ textAlign: 'left', maxWidth: 560, marginLeft: 0 }}>
        Sirf initial stock darj karein — baqi sab automatic hai. Jab bhi koi order approve hoga, us bottle ka stock khud kam ho jayega.
      </p>

      {list.error && <p className="form-error">{list.error}</p>}
      {note && <p className="form-ok">{note}</p>}

      <div className="inv-cards">
        {(list.rows || []).map((row) => {
          const band = row.band
          return (
            <div key={row.id} className={`inv-card inv-${band}`}>
              <div className="inv-header">
                <div>
                  <strong className="inv-name">{row.name}</strong>
                  <span className="inv-meta">{row.volume_ml} ml · {pkr(row.price, 0)}</span>
                </div>
                <span className={`inv-status-badge inv-badge-${band}`}>
                  {band === 'ok' ? 'In Stock' : band === 'low' ? 'Low Stock' : 'Out of Stock'}
                </span>
              </div>

              <div className="inv-stats">
                <div className="inv-stat">
                  <span>Remaining</span>
                  <strong>{row.stock_qty}</strong>
                </div>
                <div className="inv-stat">
                  <span>Sold (auto)</span>
                  <strong>{row.sold_count}</strong>
                </div>
                <div className="inv-stat">
                  <span>Alert at</span>
                  <strong>{row.low_stock}</strong>
                </div>
              </div>

              <div className="inv-set-row">
                <input
                  className="house-qty inv-set-input"
                  type="number"
                  min="0"
                  placeholder="Total bottles in hand"
                  value={inputs[row.id] ?? ''}
                  onChange={(e) => setInputs((c) => ({ ...c, [row.id]: e.target.value }))}
                  onKeyDown={(e) => e.key === 'Enter' && setStock(row)}
                />
                <button
                  type="button"
                  className="ghost tiny"
                  disabled={list.busy || inputs[row.id] === '' || inputs[row.id] === undefined}
                  onClick={() => setStock(row)}
                >
                  Set Stock
                </button>
              </div>
              <p className="inv-hint">
                Yahan woh number darj karein jo aap ke paas abhi physically maujood hain. System khud baqi calculate karega.
              </p>
            </div>
          )
        })}
      </div>
    </section>
  )
}
