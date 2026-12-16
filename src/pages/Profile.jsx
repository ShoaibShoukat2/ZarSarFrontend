import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { mediaUrl } from '../api'
import { Shell } from '../components/Layout'
import { DarkButton, Field } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { errorText, formatDate, initials } from '../utils'

export default function Profile() {
  const { user, setUser } = useAuth()
  const [form, setForm] = useState({
    full_name: user.full_name || '',
    phone: user.phone || '',
    address: user.address || '',
    city: user.city || '',
  })
  const [notes, setNotes] = useState([])
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let live = true
    api.get('/notifications/').then(async (response) => {
      if (!live) return
      setNotes(response.data)
      if (response.data.some((note) => !note.is_read)) {
        const me = await api.post('/notifications/read/')
        if (live) setUser(me.data)
      }
    }).catch(() => {})
    return () => { live = false }
  }, [setUser])

  function set(key) {
    return (event) => setForm((current) => ({ ...current, [key]: event.target.value }))
  }

  async function onPhoto(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Choose a JPG, PNG, or WEBP photo.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Photo must be under 5MB.')
      return
    }
    const body = new FormData()
    body.append('photo', file)
    setBusy(true)
    setSaved(false)
    setError('')
    try {
      const { data } = await api.post('/auth/photo/', body)
      setUser(data)
      setSaved(true)
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  async function save(event) {
    event.preventDefault()
    setBusy(true)
    setSaved(false)
    setError('')
    try {
      const { data } = await api.patch('/auth/me/', form)
      setUser(data)
      setSaved(true)
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Shell title="Profile" nav={user.account_status === 'approved'}>
      <div className="narrow">
        <label className="avatar avatar-pick">
          {user.photo ? <img src={mediaUrl(user.photo)} alt="" /> : initials(user.full_name)}
          <input type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={onPhoto} />
          <span>{busy ? 'Saving' : 'Photo'}</span>
        </label>
        <h1 className="page-title" style={{ marginBottom: 6 }}>{user.full_name}</h1>
        <p className="center"><span className="rank-badge">{user.rank?.label || 'Bronze Seller'}</span></p>
        <p className="center" style={{ color: '#8d7344', marginTop: 8 }}>
          {user.rank?.sales || 0} verified sales
          {user.rank?.next ? ` · ${user.rank.next.remaining} more for ${user.rank.next.label}` : ''}
        </p>
        <p className="center"><span className="pill">{user.account_status.replace('_', ' ')}</span></p>
        <p className="center" style={{ color: '#8d7344', marginTop: 8 }}>{user.email}</p>
        <p className="center" style={{ color: '#8d7344' }}>Code {user.referral_code}</p>
        <Link className="setting-row" to="/settings" style={{ marginTop: 14 }}>
          <span>Settings</span>
          <span>Alerts & logout</span>
        </Link>
        {error && <p className="form-error">{error}</p>}
        {saved && <p className="form-ok">Profile saved.</p>}
        <form onSubmit={save} style={{ marginTop: 16 }}>
          <Field placeholder="Your Name" aria-label="Name" value={form.full_name} onChange={set('full_name')} required />
          <Field placeholder="Mobile / WhatsApp Number" aria-label="Phone" value={form.phone} onChange={set('phone')} required />
          <Field placeholder="Address" aria-label="Address" value={form.address} onChange={set('address')} required />
          <Field placeholder="City Name" aria-label="City" value={form.city} onChange={set('city')} required />
          <DarkButton type="submit" loading={busy}>Save profile</DarkButton>
        </form>
        <h2 className="page-title" style={{ fontSize: 30, marginTop: 28 }}>Notes from the house</h2>
        {notes.length === 0 && <p className="center">No notes yet.</p>}
        {notes.map((note) => (
          <article className="note" key={note.id} style={{ display: 'block' }}>
            <strong>{note.title}</strong>
            <p>{note.body}</p>
            <small style={{ color: '#8a7352' }}>{formatDate(note.created_at)}</small>
          </article>
        ))}
      </div>
    </Shell>
  )
}
