import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, KeyRound, Mail } from 'lucide-react'
import { Shell } from '../components/Layout'
import { Aside } from '../components/visuals'
import { DarkButton, Field, Loader } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { errorText, homeFor, waLink } from '../utils'

export default function Login() {
  const navigate = useNavigate()
  const { user, loading, login, demoLogin, company } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const chat = waLink(company)

  if (loading) return <Loader />
  if (user) return <Navigate to={homeFor(user)} replace />

  async function submit(event) {
    event?.preventDefault()
    setError('')
    setBusy(true)
    try {
      const member = await login(email.trim().toLowerCase(), password)
      navigate(homeFor(member))
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  async function preview(role) {
    setError('')
    setBusy(true)
    try {
      const member = await demoLogin(role)
      navigate(homeFor(member))
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Shell title="Member login">
      <div className="split">
        <Aside
          kicker={company?.login_kicker}
          title={company?.login_title}
          text={company?.login_text}
        />
        <form className="narrow" onSubmit={submit}>
          <h1 className="page-title">Member Login</h1>
          {error && <p className="form-error" role="alert">{error}</p>}
          <Field icon={Mail} type="email" placeholder="Your Email" aria-label="Email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          <Field
            icon={KeyRound}
            type={show ? 'text' : 'password'}
            placeholder="Password"
            aria-label="Password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            trailing={<button type="button" className="icon-btn" onClick={() => setShow((value) => !value)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>}
          />
          <DarkButton type="submit" loading={busy}>Enter</DarkButton>
          {company?.demo_login && (
            <>
              <p className="foot-links">
                <button type="button" className="text-btn" onClick={() => preview('member')}>Preview the member desk</button>
              </p>
              <p className="foot-links">
                <button type="button" className="text-btn" onClick={() => preview('admin')}>Preview the house desk</button>
              </p>
            </>
          )}
          <p className="foot-links">
            <Link to="/shop">Choose a bottle</Link>
            {chat && (
              <>
                <span aria-hidden="true">·</span>
                <a href={chat} target="_blank" rel="noreferrer">Reset on WhatsApp</a>
              </>
            )}
          </p>
        </form>
      </div>
    </Shell>
  )
}
