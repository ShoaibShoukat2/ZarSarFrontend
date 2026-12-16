import { useMemo, useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import api from '../../api'
import { useAuth } from '../../context/AuthContext'
import { errorText, formatDate } from '../../utils'
import {
  ConfirmModal, EditModal, HouseTable, RowActions, StatusPill, Toolbar, memberLabel, optionize, useList,
} from './shared'

const EMPTY = {
  full_name: '', email: '', password: '', phone: '', address: '', city: '',
  account_status: 'pending_payment', selected_tier: '', referred_by: '',
  status_note: '', is_staff: false, is_active: true,
}

export default function Members() {
  const navigate = useNavigate()
  const { enterMemberDesk } = useAuth()
  const { lookups, refresh } = useOutletContext()
  const list = useList('/admin/members/')
  const [form, setForm] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [note, setNote] = useState('')

  const fields = useMemo(() => [
    { key: 'full_name', label: 'Full name', required: true },
    { key: 'email', label: 'Email', type: 'email', required: true },
    { key: 'password', label: form?.id ? 'New password (optional)' : 'Password', type: 'password', required: !form?.id },
    { key: 'phone', label: 'Phone' },
    { key: 'city', label: 'City' },
    { key: 'address', label: 'Address', type: 'textarea', rows: 3 },
    { key: 'account_status', label: 'Account status', type: 'select', required: true, options: lookups.account_statuses || [] },
    { key: 'selected_tier', label: 'Bottle', type: 'select', options: optionize(lookups.products) },
    { key: 'referred_by', label: 'Referred by', type: 'select', options: optionize(lookups.members) },
    { key: 'status_note', label: 'Status note', type: 'textarea', rows: 3 },
    { key: 'is_staff', label: 'House staff', type: 'checkbox' },
    { key: 'is_active', label: 'Active', type: 'checkbox' },
  ], [form, lookups])

  function setValue(key, value) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function openEdit(row) {
    list.setError('')
    setForm({
      ...EMPTY,
      ...row,
      password: '',
      selected_tier: row.selected_tier ? String(row.selected_tier) : '',
      referred_by: row.referred_by ? String(row.referred_by) : '',
    })
  }

  async function save(event) {
    event.preventDefault()
    list.setBusy(true)
    list.setError('')
    try {
      const payload = {
        full_name: form.full_name,
        email: form.email,
        phone: form.phone,
        address: form.address,
        city: form.city,
        account_status: form.account_status,
        status_note: form.status_note,
        is_staff: Boolean(form.is_staff),
        is_active: Boolean(form.is_active),
        selected_tier: form.selected_tier || null,
        referred_by: form.referred_by || null,
      }
      if (form.password) payload.password = form.password
      if (form.id) await api.patch(`/admin/members/${form.id}/`, payload)
      else await api.post('/admin/members/', payload)
      setForm(null)
      setNote('Member saved.')
      await list.load()
      refresh?.()
    } catch (err) {
      list.setError(errorText(err))
    } finally {
      list.setBusy(false)
    }
  }

  async function openDesk(row) {
    list.setBusy(true)
    list.setError('')
    try {
      const { data } = await api.post(`/admin/members/${row.id}/login/`)
      enterMemberDesk(data.access, data.user)
      navigate('/dashboard')
    } catch (err) {
      list.setError(errorText(err))
    } finally {
      list.setBusy(false)
    }
  }

  async function remove() {
    list.setBusy(true)
    try {
      await api.delete(`/admin/members/${confirm.id}/`)
      setConfirm(null)
      setNote('Member deleted.')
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
      <h1 className="page-title">Members</h1>
      {list.error && <p className="form-error">{list.error}</p>}
      {note && <p className="form-ok">{note}</p>}
      <Toolbar
        q={list.q} setQ={list.setQ}
        status={list.status} setStatus={list.setStatus}
        statuses={lookups.account_statuses}
        onCreate={() => { list.setError(''); setForm({ ...EMPTY }) }}
        createLabel="Add member"
        placeholder="Search name, email, code, city"
      />
      <HouseTable
        empty="No members found."
        rows={list.rows}
        columns={[
          { label: 'Member', render: (row) => (
            <div>
              <strong>{memberLabel(row)}</strong>
              <div className="muted">{row.email}</div>
            </div>
          ) },
          { label: 'City', key: 'city' },
          { label: 'Status', render: (row) => <StatusPill value={row.account_status} /> },
          { label: 'Code', key: 'referral_code' },
          { label: 'Bottle', render: (row) => row.tier?.name || '—' },
          { label: 'Joined', render: (row) => formatDate(row.date_joined) },
          { label: '', narrow: true, render: (row) => (
            <RowActions onEdit={() => openEdit(row)} onDelete={() => setConfirm(row)}>
              {row.account_status === 'approved' && row.is_active && (
                <button type="button" className="ghost tiny" onClick={() => openDesk(row)}>Login</button>
              )}
            </RowActions>
          ) },
        ]}
      />
      {form && (
        <EditModal
          title={form.id ? 'Edit member' : 'New member'}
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
          title="Delete this member?"
          text={`${memberLabel(confirm)} and their orders, pocket, and notes will be removed.`}
          onClose={() => setConfirm(null)}
          onConfirm={remove}
          busy={list.busy}
          danger
        />
      )}
    </section>
  )
}
