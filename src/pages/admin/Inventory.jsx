import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import api from '../../api'
import { errorText, pkr } from '../../utils'
import { HouseTable, Toolbar, useList } from './shared'

export default function Inventory() {
  const { refresh } = useOutletContext()
  const list = useList('/admin/inventory/')
  const [note, setNote] = useState('')
  const [add, setAdd] = useState({})

  async function save(row, payload) {
    list.setBusy(true)
    list.setError('')
    try {
      await api.patch(`/admin/inventory/${row.id}/`, payload)
      setNote(`${row.name} stock updated.`)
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
      <p className="lede" style={{ textAlign: 'left', maxWidth: 520, marginLeft: 0 }}>
        Add the bottles you have. Approving a member removes one from the bottle they chose. Only what is left is shown here.
      </p>
      {list.error && <p className="form-error">{list.error}</p>}
      {note && <p className="form-ok">{note}</p>}
      <Toolbar q={list.q} setQ={list.setQ} placeholder="Search bottles" />
      <HouseTable
        empty="No bottles in stock records."
        rows={list.rows}
        columns={[
          { label: 'Bottle', render: (row) => (
            <div>
              <strong>{row.name}</strong>
              <div className="muted">{row.volume_ml} ml · {pkr(row.price, 0)}</div>
            </div>
          ) },
          { label: 'Remaining', render: (row) => <strong>{row.stock_qty}</strong> },
          { label: '', narrow: true, render: (row) => (
            <div className="house-row-actions">
              <input
                className="house-qty"
                type="number"
                min="1"
                placeholder="Bottles"
                value={add[row.id] ?? ''}
                onChange={(event) => setAdd((current) => ({ ...current, [row.id]: event.target.value }))}
              />
              <button
                type="button"
                className="ghost tiny"
                disabled={list.busy || !add[row.id]}
                onClick={() => {
                  save(row, { add_stock: Number(add[row.id]) })
                  setAdd((current) => ({ ...current, [row.id]: '' }))
                }}
              >
                Add
              </button>
            </div>
          ) },
        ]}
      />
    </section>
  )
}
