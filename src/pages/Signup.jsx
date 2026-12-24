import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Globe, KeyRound, Mail, MapPin, Smartphone, User } from 'lucide-react'
import { Shell } from '../components/Layout'
import { Aside } from '../components/visuals'
import { DarkButton, Field, Loader } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { errorText, homeFor, pkr, readTier } from '../utils'

const EMPTY = {
  full_name: '',
  email: '',
  password: '',
  confirm_password: '',
  address: '',
  city: '',
  phone: '',
}

export default function Signup() {
  const navigate = useNavigate()
  const { user, loading, register, company } = useAuth()
  const tier = readTier()
  const ref = localStorage.getItem('zarsar_ref') || ''
  const [form, setForm] = useState(EMPTY)
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (loading) return <Loader />
  if (user) return <Navigate to={homeFor(user)} replace />
  if (!tier) return <Navigate to="/shop" replace />
  if (!ref) return <Navigate to="/login" replace />

  function set(key) {
    return (event) => setForm((current) => ({ ...current, [key]: event.target.value }))
  }

  async function onSubmit(event) {
    event.preventDefault()
    setError('')
    if (form.password !== form.confirm_password) {
      setError('Passwords do not match.')
      return
    }
    setBusy(true)
    try {
      await register({
        ...form,
        email: form.email.trim().toLowerCase(),
        referral_code: ref,
        tier_slug: tier.slug,
      })
      localStorage.removeItem('zarsar_ref')
      navigate('/payment')
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Shell title="Create your account">
      <div className="split">
        <Aside
          kicker={company?.signup_kicker}
          title={company?.signup_title}
          text={company?.signup_text}
        />
        <form className="narrow" onSubmit={onSubmit}>
          <h1 className="page-title">Create Your Account</h1>
          <div className="summary-chip">
            <span>{tier.name} · {tier.volume_ml}ML</span>
            <strong>{pkr(tier.price, 0)}</strong>
          </div>
          {ref && <p className="invite-line">Invited with {ref}</p>}
          {error && <p className="form-error" role="alert">{error}</p>}
          <Field icon={User} placeholder="Your Name" aria-label="Your name" autoComplete="name" value={form.full_name} onChange={set('full_name')} required />
          <Field icon={Mail} type="email" placeholder="Your Email" aria-label="Email" autoComplete="email" value={form.email} onChange={set('email')} required />
          <Field
            icon={KeyRound}
            type={show ? 'text' : 'password'}
            placeholder="Password"
            aria-label="Password"
            autoComplete="new-password"
            value={form.password}
            onChange={set('password')}
            required
            trailing={<button type="button" className="icon-btn" onClick={() => setShow((value) => !value)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>}
          />
          <Field icon={KeyRound} type={show ? 'text' : 'password'} placeholder="Confirm Password" aria-label="Confirm password" autoComplete="new-password" value={form.confirm_password} onChange={set('confirm_password')} required />
          <Field icon={MapPin} placeholder="Address" aria-label="Address" autoComplete="street-address" value={form.address} onChange={set('address')} required />
          <Field icon={Globe} placeholder="City Name" aria-label="City" autoComplete="address-level2" value={form.city} onChange={set('city')} required />
          <label className="field">
            <Smartphone className="field-icon" strokeWidth={1.5} />
            <input aria-label="Mobile or WhatsApp number" autoComplete="tel" value={form.phone} onChange={set('phone')} required />
            {!form.phone && <span className="fake-ph">Mobile Number<br />WhatsApp Number</span>}
          </label>
          <DarkButton type="submit" loading={busy}>Sign up</DarkButton>
          <p className="foot-links"><Link to="/login">Already a member</Link></p>
        </form>
      </div>
    </Shell>
  )
}
