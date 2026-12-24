import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Camera, Copy, CreditCard, Hash, Phone, User, UserCircle } from 'lucide-react'
import api from '../api'
import { Shell } from '../components/Layout'
import { Aside } from '../components/visuals'
import { DarkButton, Field } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { errorText, pkr, readTier } from '../utils'

export default function Payment() {
  const navigate = useNavigate()
  const { user, setUser, company } = useAuth()
  const stored = readTier()
  const tier = stored || user?.tier
  const [form, setForm] = useState({ transaction_id: '', sender_number: '', sender_name: user?.full_name || '' })
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [error, setError] = useState('')
  const [done, setDone] = useState(null)
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!file) { setPreview(''); return undefined }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  function set(key) {
    return (event) => setForm((current) => ({ ...current, [key]: event.target.value }))
  }

  function copyAccount() {
    const num = company?.account_number || ''
    navigator.clipboard?.writeText(num).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  function takeFile(next) {
    if (!next) return
    if (!next.type.startsWith('image/')) { setError('Attach a JPG, PNG, or WEBP screenshot.'); return }
    setError('')
    setFile(next)
  }

  async function onSubmit(event) {
    event.preventDefault()
    if (!tier) { navigate('/shop'); return }
    if (!file) { setError('Attach the payment screenshot.'); return }
    setBusy(true)
    setError('')
    try {
      const body = new FormData()
      body.append('transaction_id', form.transaction_id.trim())
      body.append('sender_number', form.sender_number.trim())
      body.append('sender_name', form.sender_name.trim())
      body.append('tier_slug', tier.slug)
      body.append('screenshot', file)
      const { data } = await api.post('/payments/', body)
      setUser(data.user)
      localStorage.removeItem('zarsar_tier')
      if (data.user.account_status === 'approved') setDone(data.order)
      else navigate('/review')
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  if (!tier) {
    return (
      <Shell title="Payment">
        <div className="narrow center">
          <h1 className="page-title">Choose a bottle first</h1>
          <Link className="dark-btn" to="/shop">Back to tiers</Link>
        </div>
      </Shell>
    )
  }

  return (
    <Shell title="Payment" nav={user?.account_status === 'approved'}>
      <div className="split">
        <Aside kicker={company?.payment_kicker} title={company?.payment_title} text={company?.payment_text} />
        <form className="narrow" onSubmit={onSubmit}>
          <h1 className="page-title">Payment Details & Verification</h1>
          {done ? (
            <div className="form-ok" role="status">
              {done.product_name} is under review. Tracking {done.tracking_code}.
              <p className="foot-links"><Link to="/trace">Trace this order</Link></p>
            </div>
          ) : (
            <>
              {/* Product chip */}
              <div className="pay-tier-chip">
                <span>{tier.name} · {tier.volume_ml}ML</span>
                <strong>{pkr(tier.price, 0)}</strong>
              </div>

              {/* Bank details dark card */}
              <div className="pay-bank-card">
                <div className="pay-bank-row">
                  <span className="pay-bank-icon"><UserCircle size={18} strokeWidth={1.6} /></span>
                  <span className="pay-bank-label">Account Holder Name</span>
                  <span className="pay-bank-value">{(company?.account_holder || '—').toUpperCase()}</span>
                </div>
                <div className="pay-bank-divider" />
                <div className="pay-bank-row">
                  <span className="pay-bank-icon"><CreditCard size={18} strokeWidth={1.6} /></span>
                  <span className="pay-bank-label">Account Number</span>
                  <span className="pay-bank-value pay-bank-num">
                    {company?.account_number || '—'}
                    <button type="button" className="pay-copy-btn" onClick={copyAccount} aria-label="Copy account number">
                      {copied ? '✓' : <Copy size={14} />}
                    </button>
                  </span>
                </div>
                <div className="pay-bank-divider" />
                <div className="pay-bank-row">
                  <span className="pay-bank-icon"><Hash size={18} strokeWidth={1.6} /></span>
                  <span className="pay-bank-label">Payment Method</span>
                  <span className="pay-bank-value">{(company?.bank_name || '—').toUpperCase()}</span>
                </div>
              </div>

              {error && <p className="form-error" role="alert">{error}</p>}

              <Field icon={Hash} placeholder="Transaction ID" aria-label="Transaction ID" value={form.transaction_id} onChange={set('transaction_id')} required />
              <Field icon={Phone} placeholder="Sender Number (The number used for payment)" aria-label="Sender number" autoComplete="tel" value={form.sender_number} onChange={set('sender_number')} required />
              <Field icon={User} placeholder="Sender Name" aria-label="Sender name" autoComplete="name" value={form.sender_name} onChange={set('sender_name')} required />

              <label
                className="field-file"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => { e.preventDefault(); takeFile(e.dataTransfer.files?.[0]) }}
              >
                <Camera strokeWidth={1.5} />
                <span>
                  <strong>{file ? file.name : 'Attach Payment Screenshot'}</strong>
                  <small>{file ? 'Tap to replace' : 'Tap to add'}</small>
                </span>
                <input type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => takeFile(e.target.files?.[0])} />
              </label>
              {preview && <img className="shot" src={preview} alt="Payment screenshot preview" />}

              <DarkButton type="submit" loading={busy}>Confirm payment</DarkButton>
            </>
          )}
        </form>
      </div>
    </Shell>
  )
}

export default function Payment() {
  const navigate = useNavigate()
  const { user, setUser, company } = useAuth()
  const stored = readTier()
  const tier = stored || user?.tier
  const [form, setForm] = useState({ transaction_id: '', sender_number: '', sender_name: user?.full_name || '' })
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [error, setError] = useState('')
  const [done, setDone] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!file) {
      setPreview('')
      return undefined
    }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  function set(key) {
    return (event) => setForm((current) => ({ ...current, [key]: event.target.value }))
  }

  function takeFile(next) {
    if (!next) return
    if (!next.type.startsWith('image/')) {
      setError('Attach a JPG, PNG, or WEBP screenshot.')
      return
    }
    setError('')
    setFile(next)
  }

  async function onSubmit(event) {
    event.preventDefault()
    if (!tier) {
      navigate('/shop')
      return
    }
    if (!file) {
      setError('Attach the payment screenshot.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const body = new FormData()
      body.append('transaction_id', form.transaction_id.trim())
      body.append('sender_number', form.sender_number.trim())
      body.append('sender_name', form.sender_name.trim())
      body.append('tier_slug', tier.slug)
      body.append('screenshot', file)
      const { data } = await api.post('/payments/', body)
      setUser(data.user)
      localStorage.removeItem('zarsar_tier')
      if (data.user.account_status === 'approved') setDone(data.order)
      else navigate('/review')
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  if (!tier) {
    return (
      <Shell title="Payment">
        <div className="narrow center">
          <h1 className="page-title">Choose a bottle first</h1>
          <Link className="dark-btn" to="/shop">Back to tiers</Link>
        </div>
      </Shell>
    )
  }

  return (
    <Shell title="Payment" nav={user?.account_status === 'approved'}>
      <div className="split">
        <Aside
          kicker={company?.payment_kicker}
          title={company?.payment_title}
          text={company?.payment_text}
        />
        <form className="narrow" onSubmit={onSubmit}>
          <h1 className="page-title">Payment Details & Verification</h1>
          {done ? (
            <div className="form-ok" role="status">
              {done.product_name} is under review. Tracking {done.tracking_code}. You can follow it from Trace Order.
              <p className="foot-links"><Link to="/trace">Trace this order</Link></p>
            </div>
          ) : (
            <>
              <div className="summary-chip">
                <span>{tier.name} · {tier.volume_ml}ML</span>
                <strong>{pkr(tier.price, 0)}</strong>
              </div>
              <div className="bank-details">
                <div className="summary-chip">
                  <span>Payment Method</span>
                  <strong>{company?.bank_name || '—'}</strong>
                </div>
                <div className="account-number">
                  <span>Account Number</span>
                  <strong>{company?.account_number || '—'}</strong>
                </div>
                <div className="summary-chip">
                  <span>Account Holder</span>
                  <strong>{company?.account_holder || '—'}</strong>
                </div>
              </div>
              {error && <p className="form-error" role="alert">{error}</p>}
              <Field icon={Hash} placeholder="Transaction ID" aria-label="Transaction ID" value={form.transaction_id} onChange={set('transaction_id')} required />
              <Field icon={Phone} placeholder="Sender Number (The number used for payment)" aria-label="Sender number" autoComplete="tel" value={form.sender_number} onChange={set('sender_number')} required />
              <Field icon={User} placeholder="Sender Name" aria-label="Sender name" autoComplete="name" value={form.sender_name} onChange={set('sender_name')} required />
              <label
                className="field-file"
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => { event.preventDefault(); takeFile(event.dataTransfer.files?.[0]) }}
              >
                <Camera strokeWidth={1.5} />
                <span>
                  <strong>{file ? file.name : 'Attach Payment Screenshot'}</strong>
                  <small>{file ? 'Tap to replace' : 'Tap to add'}</small>
                </span>
                <input type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(event) => takeFile(event.target.files?.[0])} />
              </label>
              {preview && <img className="shot" src={preview} alt="Payment screenshot preview" />}
              <DarkButton type="submit" loading={busy}>Confirm payment</DarkButton>
            </>
          )}
        </form>
      </div>
    </Shell>
  )
}
