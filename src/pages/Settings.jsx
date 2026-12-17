import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'
import { Shell } from '../components/Layout'
import { DarkButton, Field } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { errorText } from '../utils'

export default function Settings() {
  const navigate = useNavigate()
  const { user, setUser, logout, company } = useAuth()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ old_password: '', new_password: '', confirm_password: '' })
  const [error, setError] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)

  async function toggle(key) {
    const previous = user
    setUser({ ...user, [key]: !user[key] })
    try {
      const { data } = await api.patch('/auth/me/', { [key]: !previous[key] })
      setUser(data)
    } catch (err) {
      setUser(previous)
      setError(errorText(err))
    }
  }

  async function changePassword(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setNote('')
    try {
      const { data } = await api.post('/auth/password/', form)
      setNote(data.detail)
      setForm({ old_password: '', new_password: '', confirm_password: '' })
      setOpen(false)
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Shell title="Settings" nav={user.account_status === 'approved'}>
      <h1 className="page-title">Settings</h1>
      <div className="narrow">
        {error && <p className="form-error">{error}</p>}
        {note && <p className="form-ok">{note}</p>}
        <div className="setting-row">
          <span>Order notifications</span>
          <button type="button" className={user.notify_orders ? 'toggle on' : 'toggle'} aria-pressed={user.notify_orders} onClick={() => toggle('notify_orders')}><i /></button>
        </div>
        <div className="setting-row">
          <span>Pocket notifications</span>
          <button type="button" className={user.notify_wallet ? 'toggle on' : 'toggle'} aria-pressed={user.notify_wallet} onClick={() => toggle('notify_wallet')}><i /></button>
        </div>
        <button className="setting-row" type="button" onClick={() => setOpen((value) => !value)}>
          <span>Change password</span>
          <span>{open ? 'Close' : 'Edit'}</span>
        </button>
        {open && (
          <form onSubmit={changePassword} style={{ marginBottom: 12 }}>
            <Field type="password" placeholder="Current password" aria-label="Current password" autoComplete="current-password" value={form.old_password} onChange={(event) => setForm({ ...form, old_password: event.target.value })} required />
            <Field type="password" placeholder="New password" aria-label="New password" autoComplete="new-password" value={form.new_password} onChange={(event) => setForm({ ...form, new_password: event.target.value })} required />
            <Field type="password" placeholder="Confirm new password" aria-label="Confirm new password" autoComplete="new-password" value={form.confirm_password} onChange={(event) => setForm({ ...form, confirm_password: event.target.value })} required />
            <DarkButton type="submit" loading={busy}>Update password</DarkButton>
          </form>
        )}
        {user.is_staff && (
          <button className="setting-row" type="button" onClick={() => navigate('/admin')}>
            <span>House desk</span>
            <span>Open</span>
          </button>
        )}
        <div className="setting-section-label">Contact Us</div>
        {company?.whatsapp && (
          <a className="setting-row" href={`https://wa.me/${company.whatsapp}`} target="_blank" rel="noreferrer">
            <span>WhatsApp</span>
            <span>Open</span>
          </a>
        )}
        {company?.gmail && (
          <a className="setting-row" href={`mailto:${company.gmail}`}>
            <span>Email</span>
            <span>{company.gmail}</span>
          </a>
        )}
        <button
          className="dark-btn"
          type="button"
          onClick={() => { logout(); navigate('/login') }}
        >
          Log out
        </button>
      </div>
    </Shell>
  )
}
