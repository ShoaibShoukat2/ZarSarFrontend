import { useCallback, useEffect, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { motion } from 'framer-motion'
import api from '../api'
import { Shell } from '../components/Layout'
import { CountUp, DarkButton, Field, Modal } from '../components/ui'
import { rise, stagger } from '../motion'
import { useAuth } from '../context/AuthContext'
import { errorText, formatDate, pkr } from '../utils'

export default function WalletPage() {
  const { company } = useAuth()
  const [wallet, setWallet] = useState(null)
  const [error, setError] = useState('')
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const bank = company?.bank_name || ''
  const nextAmount = wallet?.next_withdrawal ? Number(wallet.next_withdrawal) : 0
  const [form, setForm] = useState({ amount: '', bank_name: '', account_title: '', account_number: '' })

  const load = useCallback(async () => {
    const { data } = await api.get('/wallet/')
    setWallet(data)
  }, [])

  useEffect(() => {
    load().catch((err) => setError(errorText(err)))
  }, [load])

  async function withdraw(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const { data } = await api.post('/wallet/withdraw/', form)
      setWallet(data)
      setOpen(false)
      setNote('Withdrawal requested. The amount has left your balance and waits for the house.')
      setForm({ amount: '', bank_name: bank, account_title: '', account_number: '' })
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  async function transferReward() {
    setBusy(true)
    setError('')
    try {
      const { data } = await api.post('/wallet/reward-transfer/')
      setWallet(data)
      setNote('Reward moved into your current balance.')
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  const close = useCallback(() => setOpen(false), [])

  return (
    <Shell title="Wallet & Pocket" nav>
      <h1 className="page-title">Wallet & Pocket</h1>
      {error && <p className="form-error" role="alert">{error}</p>}
      {note && <p className="form-ok" role="status">{note}</p>}
      {!wallet ? <div className="skeleton" /> : (
        <>
          <motion.div className="stat-grid" variants={stagger} initial="hidden" animate="show">
            {[
              ['Current Balance', wallet.balance],
              ['Total Earned from Sales', wallet.total_earned],
              ['Total Withdrawn', wallet.total_withdrawn],
              ['ZarSar Reward', wallet.reward],
            ].map(([label, value]) => (
              <motion.article key={label} className="stat-card" variants={rise}>
                <span>{label}</span>
                <strong><CountUp value={value} /></strong>
              </motion.article>
            ))}
          </motion.div>
          <section className="history">
            <h2>Wallet history</h2>
            <div className="history-scroll">
              {(!wallet.entries || wallet.entries.length === 0) && <p className="center">No bonuses yet.</p>}
              {wallet.entries?.map((item) => (
                <div className="history-row" key={item.id}>
                  <span>{formatDate(item.created_at)} · {item.note} · {pkr(item.amount, 0)}</span>
                  <span className="check" aria-hidden="true"><Check size={14} /></span>
                </div>
              ))}
            </div>
          </section>
          <div className="stack-gap" style={{ marginTop: 16 }}>
            <button className="dark-btn" type="button" onClick={() => { setError(''); setForm((current) => ({ ...current, amount: nextAmount ? String(nextAmount) : current.amount, bank_name: current.bank_name || bank })); setOpen(true) }}>Request withdrawal</button>
            {nextAmount > 0 && <p className="center" style={{ color: '#8d7344' }}>Next withdrawal is exactly {pkr(nextAmount, 0)}.</p>}
            <button className="dark-btn" type="button" disabled={busy || Number(wallet.reward) <= 0} onClick={transferReward}>
              Move reward into balance
            </button>
          </div>
          <section className="history">
            <h2>Withdrawal History</h2>
            <div className="history-scroll">
              {wallet.withdrawals.length === 0 && <p className="center">No withdrawals yet.</p>}
              {wallet.withdrawals.map((item) => (
                <div className="history-row" key={item.id}>
                  <span>Date: {formatDate(item.created_at)}, Amount: {pkr(item.amount, Number(item.amount) % 1 === 0 ? 0 : 2)}, Status: {item.status[0].toUpperCase() + item.status.slice(1)}</span>
                  <span className="check" aria-hidden="true">{item.status === 'approved' ? <Check size={14} /> : '•'}</span>
                </div>
              ))}
            </div>
            <div className="history-more" aria-hidden="true"><ChevronDown size={16} /></div>
          </section>
        </>
      )}
      {open && (
        <Modal onClose={close}>
          <h2 className="page-title" style={{ fontSize: 30 }}>Withdraw</h2>
          <p className="lede" style={{ fontSize: 18 }}>
            {nextAmount ? `This withdrawal must be exactly ${pkr(nextAmount, 0)}. ` : ''}The amount leaves your balance now and stays pending until the house approves it.
          </p>
          {error && <p className="form-error">{error}</p>}
          <form onSubmit={withdraw}>
            <Field placeholder="Amount" aria-label="Amount" inputMode="decimal" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} required />
            <Field placeholder="Bank Name" aria-label="Bank name" value={form.bank_name} onChange={(event) => setForm({ ...form, bank_name: event.target.value })} required />
            <Field placeholder="Account Title" aria-label="Account title" value={form.account_title} onChange={(event) => setForm({ ...form, account_title: event.target.value })} required />
            <Field placeholder="Account Number" aria-label="Account number" value={form.account_number} onChange={(event) => setForm({ ...form, account_number: event.target.value })} required />
            <DarkButton type="submit" loading={busy}>Submit request</DarkButton>
          </form>
        </Modal>
      )}
    </Shell>
  )
}
