import { useEffect, useState } from 'react'
import { DarkButton, Field } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'
import api from '../../api'
import { errorText } from '../../utils'

const GROUPS = [
  ['House', [
    ['house_name', 'House name'],
    ['tagline', 'Tagline'],
  ]],
  ['Shop', [
    ['shop_kicker', 'Kicker'],
    ['shop_title', 'Title'],
    ['shop_lede', 'Short line'],
    ['shop_aside', 'Aside text', 'textarea'],
  ]],
  ['Login & signup', [
    ['login_kicker', 'Login kicker'],
    ['login_title', 'Login title'],
    ['login_text', 'Login text', 'textarea'],
    ['signup_kicker', 'Signup kicker'],
    ['signup_title', 'Signup title'],
    ['signup_text', 'Signup text', 'textarea'],
  ]],
  ['Payment', [
    ['payment_kicker', 'Kicker'],
    ['payment_title', 'Title'],
    ['payment_text', 'Text', 'textarea'],
  ]],
  ['About', [
    ['about_intro', 'Intro', 'textarea'],
    ['about_network', 'Network copy', 'textarea'],
    ['step_transfer', 'Transfer step'],
    ['step_dispatch', 'Dispatch step'],
  ]],
  ['Bank & WhatsApp', [
    ['bank_name', 'Bank name'],
    ['account_number', 'Account number'],
    ['account_holder', 'Account holder'],
    ['whatsapp', 'WhatsApp (country code, no +)'],
    ['gmail', 'Gmail / Contact email'],
    ['commission_rate', 'Referral commission %', 'number'],
    ['min_withdraw', 'Minimum withdrawal', 'number'],
  ]],
  ['Courier tracking', [
    ['postex_token', 'PostEx token'],
    ['tcs_token', 'TCS token'],
    ['leopards_api_key', 'Leopards API key'],
    ['leopards_api_password', 'Leopards API password'],
    ['trax_api_key', 'Trax API key'],
  ]],
]

const SECRET_KEYS = ['postex_token', 'tcs_token', 'leopards_api_key', 'leopards_api_password', 'trax_api_key']

export default function House() {
  const { setCompany } = useAuth()
  const [form, setForm] = useState(null)
  const [error, setError] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api.get('/admin/company/')
      .then((response) => setForm(response.data))
      .catch((err) => setError(errorText(err)))
  }, [])

  function set(key) {
    return (event) => setForm((current) => ({ ...current, [key]: event.target.value }))
  }

  async function save(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setNote('')
    try {
      const { data } = await api.patch('/admin/company/', form)
      setForm(data)
      const pub = { ...data }
      SECRET_KEYS.forEach((key) => { delete pub[key] })
      setCompany?.((current) => ({ ...current, ...pub }))
      setNote('House settings saved. Copy, bank details, and commission now apply site-wide.')
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="house-narrow" style={{ maxWidth: 640 }}>
      <h1 className="page-title">House settings</h1>
      <p className="lede" style={{ textAlign: 'left', maxWidth: 'none', marginLeft: 0 }}>
        Every line on the public site reads from here. Products, prices, and members live in their own desks.
      </p>
      {error && <p className="form-error">{error}</p>}
      {note && <p className="form-ok">{note}</p>}
      {!form ? <div className="skeleton house-skel" /> : (
        <form onSubmit={save}>
          {GROUPS.map(([title, fields]) => (
            <div key={title} className="house-panel" style={{ marginBottom: 16 }}>
              <h2>{title}</h2>
              {title === 'Courier tracking' && (
                <p className="muted">Paste the token from the courier you ship with. After a tracking ID is saved, parcel status updates on its own.</p>
              )}
              {fields.map(([key, label, kind]) => (
                <div key={key}>
                  <span className="house-label">{label}</span>
                  <Field
                    as={kind === 'textarea' ? 'textarea' : 'input'}
                    type={kind === 'number' ? 'number' : undefined}
                    step={kind === 'number' ? '0.01' : undefined}
                    rows={kind === 'textarea' ? 3 : undefined}
                    value={form[key] ?? ''}
                    onChange={set(key)}
                  />
                </div>
              ))}
            </div>
          ))}
          <DarkButton type="submit" loading={busy}>Save house settings</DarkButton>
        </form>
      )}
    </section>
  )
}
