import { useMemo, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import api from '../../api'
import { errorText, formatDate, pkr } from '../../utils'
import {
  ConfirmModal, EditModal, HouseTable, RowActions, StatusPill, Toolbar, optionize, useList,
} from './shared'

const EMPTY = {
  user: '', product: '', status: 'under_review',
  shipping_name: '', shipping_phone: '', shipping_address: '', shipping_city: '',
}

export default function Orders() {
  const { lookups, refresh } = useOutletContext()
  const list = useList('/admin/orders/')
  const [form, setForm] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [note, setNote] = useState('')

  const fields = useMemo(() => [
    { key: 'user', label: 'Member', type: 'select', required: true, options: optionize(lookups.members) },
    { key: 'product', label: 'Bottle', type: 'select', required: true, options: optionize(lookups.products) },
    { key: 'status', label: 'Status', type: 'select', required: true, options: lookups.order_statuses || [] },
    { key: 'shipping_name', label: 'Ship to' },
    { key: 'shipping_phone', label: 'Phone' },
    { key: 'shipping_city', label: 'City' },
    { key: 'shipping_address', label: 'Address', type: 'textarea', rows: 3 },
  ], [lookups])

  function setValue(key, value) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function save(event) {
    event.preventDefault()
    list.setBusy(true)
    list.setError('')
    try {
      const payload = {
        user: form.user,
        product: form.product,
        status: form.status,
        shipping_name: form.shipping_name,
        shipping_phone: form.shipping_phone,
        shipping_address: form.shipping_address,
        shipping_city: form.shipping_city,
      }
      if (form.id) await api.patch(`/admin/orders/${form.id}/`, payload)
      else await api.post('/admin/orders/', payload)
      setForm(null)
      setNote('Order saved.')
      await list.load()
      refresh?.()
    } catch (err) {
      list.setError(errorText(err))
    } finally {
      list.setBusy(false)
    }
  }

  async function remove() {
    list.setBusy(true)
    try {
      await api.delete(`/admin/orders/${confirm.id}/`)
      setConfirm(null)
      setNote('Order deleted.')
      await list.load()
      refresh?.()
    } catch (err) {
      list.setError(errorText(err))
    } finally {
      list.setBusy(false)
    }
  }

  async function mark(row, status) {
    try {
      await api.patch(`/admin/orders/${row.id}/`, { status })
      await list.load()
      refresh?.()
    } catch (err) {
      list.setError(errorText(err))
    }
  }

  return (
    <section>
      <h1 className="page-title">Orders</h1>
      {list.error && <p className="form-error">{list.error}</p>}
      {note && <p className="form-ok">{note}</p>}
      <Toolbar
        q={list.q} setQ={list.setQ}
        status={list.status} setStatus={list.setStatus}
        statuses={lookups.order_statuses}
        onCreate={() => { list.setError(''); setForm({ ...EMPTY }) }}
        createLabel="Add order"
        placeholder="Search tracking, member, city"
      />
      <HouseTable
        empty="No orders yet."
        rows={list.rows}
        columns={[
          { label: 'Tracking', render: (row) => <strong>{row.tracking_code}</strong> },
          { label: 'Member', render: (row) => row.user_name || row.user_email },
          { label: 'Bottle', render: (row) => `${row.product_name} · ${pkr(row.amount, 0)}` },
          { label: 'Status', render: (row) => <StatusPill value={row.status} /> },
          { label: 'Placed', render: (row) => formatDate(row.created_at) },
          { label: '', narrow: true, render: (row) => (
            <RowActions
              onEdit={() => setForm({
                ...EMPTY, ...row,
                user: String(row.user),
                product: String(row.product),
              })}
              onDelete={() => setConfirm(row)}
            >
              {row.status === 'approved' && <button type="button" className="ghost tiny" onClick={() => mark(row, 'packed')}>Pack</button>}
              {row.status === 'packed' && <button type="button" className="ghost tiny" onClick={() => mark(row, 'dispatched')}>Dispatch</button>}
              {row.status === 'dispatched' && <button type="button" className="ghost tiny" onClick={() => mark(row, 'delivered')}>Deliver</button>}
            </RowActions>
          ) },
        ]}
      />
      {form && (
        <EditModal
          title={form.id ? 'Edit order' : 'New order'}
          fields={fields}
          values={form}
          setValue={setValue}
          onClose={() => setForm(null)}
          onSubmit={save}
          busy={list.busy}
          error={list.error}
        />
      )}
      {confirm && (
        <ConfirmModal
          title="Delete this order?"
          text={`${confirm.tracking_code} will be removed with its payments.`}
          onClose={() => setConfirm(null)}
          onConfirm={remove}
          busy={list.busy}
          danger
        />
      )}
    </section>
  )
}
