import { useCallback, useEffect, useMemo, useState } from 'react'
import { Check, ChevronDown, ChevronUp, Search, SlidersHorizontal, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import api from '../api'
import { Shell } from '../components/Layout'
import { CountUp, DarkButton, Field, Modal } from '../components/ui'
import { rise, stagger } from '../motion'
import { errorText, formatDate, pkr } from '../utils'

// Map entry kinds to readable labels and category tags
const KIND_META = {
  commission:  { label: 'Referral Commission', cat: 'commission' },
  sale:        { label: 'Referral Commission', cat: 'commission' },
  task:        { label: 'Task Earning',         cat: 'task'       },
  rank:        { label: 'Rank Bonus',           cat: 'rank'       },
  reward:      { label: 'Level Reward',         cat: 'rank'       },
  joining:     { label: 'Joining Bonus',        cat: 'bonus'      },
  bonus:       { label: 'Bonus',                cat: 'bonus'      },
  withdrawal:  { label: 'Withdrawal',           cat: 'withdrawal' },
}

const CATEGORIES = [
  { value: 'all',        label: 'All types'           },
  { value: 'commission', label: 'Referral Commission' },
  { value: 'task',       label: 'Task Earnings'       },
  { value: 'rank',       label: 'Rank / Level Bonus'  },
  { value: 'bonus',      label: 'Joining Bonus'       },
  { value: 'withdrawal', label: 'Withdrawals'         },
]

function kindMeta(kind) {
  return KIND_META[kind] || { label: kind, cat: 'bonus' }
}

function CategoryDot({ cat }) {
  const colors = {
    commission: '#d4a94a',
    task:       '#4ab464',
    rank:       '#7b6fd4',
    bonus:      '#d47b4a',
    withdrawal: '#e05555',
  }
  return (
    <span
      style={{
        display: 'inline-block', width: 8, height: 8, borderRadius: '50%',
        background: colors[cat] || '#8d7344', flexShrink: 0, marginTop: 4,
      }}
    />
  )
}

export default function WalletPage() {
  const [wallet, setWallet]     = useState(null)
  const [error, setError]       = useState('')
  const [open, setOpen]         = useState(false)
  const [busy, setBusy]         = useState(false)
  const [note, setNote]         = useState('')

  // History panel state
  const [histOpen, setHistOpen] = useState(false)
  const [search, setSearch]     = useState('')
  const [catFilter, setCatFilter] = useState('all')
  const [dateFilter, setDateFilter] = useState('')
  const [showFilters, setShowFilters] = useState(false)

  const [form, setForm] = useState({ amount: '', bank_name: '', account_title: '', account_number: '' })

  const nextAmount = wallet?.next_withdrawal ? Number(wallet.next_withdrawal) : 0

  const load = useCallback(async () => {
    const { data } = await api.get('/wallet/')
    setWallet(data)
  }, [])

  useEffect(() => { load().catch((err) => setError(errorText(err))) }, [load])

  // Filter + search entries
  const filteredEntries = useMemo(() => {
    const entries = wallet?.entries || []
    return entries.filter((item) => {
      const meta = kindMeta(item.kind)
      // category filter
      if (catFilter !== 'all' && meta.cat !== catFilter) return false
      // date filter
      if (dateFilter && !item.created_at.startsWith(dateFilter)) return false
      // search
      if (search) {
        const q = search.toLowerCase()
        const haystack = `${meta.label} ${item.note} ${pkr(item.amount, 0)} ${formatDate(item.created_at)}`.toLowerCase()
        if (!haystack.includes(q)) return false
      }
      return true
    })
  }, [wallet, search, catFilter, dateFilter])

  async function withdraw(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const { data } = await api.post('/wallet/withdraw/', form)
      setWallet(data)
      setOpen(false)
      setNote('Withdrawal requested. The amount has left your balance and waits for the house.')
      setForm({ amount: '', bank_name: '', account_title: '', account_number: '' })
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  const activeFilters = (catFilter !== 'all' ? 1 : 0) + (dateFilter ? 1 : 0)

  return (
    <Shell title="Wallet & Pocket" nav>
      <h1 className="page-title">Wallet & Pocket</h1>
      {error && <p className="form-error" role="alert">{error}</p>}
      {note  && <p className="form-ok"    role="status">{note}</p>}

      {!wallet ? <div className="skeleton" /> : (
        <>
          {/* Stats */}
          <motion.div className="stat-grid" variants={stagger} initial="hidden" animate="show">
            {[
              ['Current Balance',       wallet.balance],
              ['Total Earned from Sales', wallet.total_earned],
              ['Total Withdrawn',       wallet.total_withdrawn],
              ['ZarSar Reward',         wallet.reward],
            ].map(([label, value]) => (
              <motion.article key={label} className="stat-card" variants={rise}>
                <span>{label}</span>
                <strong><CountUp value={value} /></strong>
              </motion.article>
            ))}
          </motion.div>

          {/* ── Wallet History ── */}
          <section className="wh-section">
            {/* Toggle button */}
            <button
              type="button"
              className="wh-toggle"
              onClick={() => setHistOpen((v) => !v)}
              aria-expanded={histOpen}
            >
              <span className="wh-toggle-left">
                <span className="wh-toggle-title">Wallet History</span>
                {wallet.entries?.length > 0 && (
                  <span className="wh-badge">{wallet.entries.length}</span>
                )}
              </span>
              <span className="wh-toggle-icon">
                {histOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </span>
            </button>

            <AnimatePresence initial={false}>
              {histOpen && (
                <motion.div
                  key="hist"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  style={{ overflow: 'hidden' }}
                >
                  <div className="wh-body">
                    {/* Search bar */}
                    <div className="wh-search-row">
                      <div className="wh-search-wrap">
                        <Search size={15} className="wh-search-icon" />
                        <input
                          className="wh-search"
                          placeholder="Search transactions…"
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                        />
                        {search && (
                          <button type="button" className="wh-clear" onClick={() => setSearch('')}>
                            <X size={13} />
                          </button>
                        )}
                      </div>
                      <button
                        type="button"
                        className={`wh-filter-btn ${activeFilters > 0 ? 'wh-filter-active' : ''}`}
                        onClick={() => setShowFilters((v) => !v)}
                        aria-label="Filters"
                      >
                        <SlidersHorizontal size={15} />
                        {activeFilters > 0 && <span className="wh-filter-dot">{activeFilters}</span>}
                      </button>
                    </div>

                    {/* Filter panel */}
                    <AnimatePresence>
                      {showFilters && (
                        <motion.div
                          className="wh-filters"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          style={{ overflow: 'hidden' }}
                        >
                          <div className="wh-filter-row">
                            <label className="wh-filter-label">Category</label>
                            <div className="wh-cat-chips">
                              {CATEGORIES.map((c) => (
                                <button
                                  key={c.value}
                                  type="button"
                                  className={`wh-chip ${catFilter === c.value ? 'wh-chip-on' : ''}`}
                                  onClick={() => setCatFilter(c.value)}
                                >
                                  {c.label}
                                </button>
                              ))}
                            </div>
                          </div>
                          <div className="wh-filter-row">
                            <label className="wh-filter-label">Date</label>
                            <input
                              type="month"
                              className="wh-date-input"
                              value={dateFilter}
                              onChange={(e) => setDateFilter(e.target.value)}
                            />
                            {dateFilter && (
                              <button type="button" className="wh-clear-date" onClick={() => setDateFilter('')}>
                                Clear
                              </button>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Results count */}
                    {(search || catFilter !== 'all' || dateFilter) && (
                      <p className="wh-result-count">
                        {filteredEntries.length} result{filteredEntries.length === 1 ? '' : 's'}
                        {activeFilters > 0 && (
                          <button type="button" className="wh-reset" onClick={() => { setCatFilter('all'); setDateFilter(''); setSearch('') }}>
                            Reset all
                          </button>
                        )}
                      </p>
                    )}

                    {/* Entry list */}
                    <div className="wh-list">
                      {filteredEntries.length === 0 && (
                        <p className="center" style={{ padding: '16px 0', color: '#8d7344' }}>No transactions found.</p>
                      )}
                      {filteredEntries.map((item) => {
                        const meta = kindMeta(item.kind)
                        return (
                          <div className="wh-row" key={item.id}>
                            <CategoryDot cat={meta.cat} />
                            <div className="wh-row-body">
                              <span className="wh-row-label">{meta.label}</span>
                              <span className="wh-row-note">{item.note}</span>
                            </div>
                            <div className="wh-row-right">
                              <span className="wh-row-amt">{pkr(item.amount, 0)}</span>
                              <span className="wh-row-date">{formatDate(item.created_at)}</span>
                            </div>
                            <Check size={13} className="wh-check" />
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>

          {/* Request withdrawal */}
          <div style={{ marginTop: 16 }}>
            <button
              className="dark-btn"
              type="button"
              onClick={() => {
                setError('')
                setForm((c) => ({ ...c, amount: nextAmount ? String(nextAmount) : c.amount, bank_name: '' }))
                setOpen(true)
              }}
            >
              Request withdrawal
            </button>
          </div>

          {/* Withdrawal History */}
          <section className="history history-withdrawals" style={{ marginTop: 20 }}>
            <h2>Withdrawal History</h2>
            <div className="history-scroll">
              {wallet.withdrawals.length === 0 && <p className="center">No withdrawals yet.</p>}
              {wallet.withdrawals.map((item) => (
                <div className="history-row" key={item.id}>
                  <span>
                    {formatDate(item.created_at)} · {pkr(item.amount, 0)} · {item.status[0].toUpperCase() + item.status.slice(1)}
                  </span>
                  <span className="check" aria-hidden="true">
                    {item.status === 'approved' ? <Check size={14} /> : '•'}
                  </span>
                </div>
              ))}
            </div>
            <div className="history-more" aria-hidden="true"><ChevronDown size={16} /></div>
          </section>
        </>
      )}

      {/* Withdraw modal */}
      {open && (
        <Modal onClose={() => setOpen(false)}>
          <h2 className="page-title" style={{ fontSize: 30 }}>Withdraw</h2>
          <p className="lede" style={{ fontSize: 18 }}>
            The amount leaves your balance now and stays pending until the house approves it.
          </p>
          {error && <p className="form-error">{error}</p>}
          <form onSubmit={withdraw}>
            <Field placeholder="Amount" aria-label="Amount" inputMode="decimal" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
            <div className="field">
              <select className="field-select" aria-label="Payment method" value={form.bank_name} onChange={(e) => setForm({ ...form, bank_name: e.target.value })} required>
                <option value="" disabled>Select Payment Method</option>
                <option value="Easypaisa">Easypaisa</option>
                <option value="JazzCash">JazzCash</option>
              </select>
            </div>
            <Field placeholder="Account Title" aria-label="Account title" value={form.account_title} onChange={(e) => setForm({ ...form, account_title: e.target.value })} required />
            <Field placeholder="Account Number" aria-label="Account number" value={form.account_number} onChange={(e) => setForm({ ...form, account_number: e.target.value })} required />
            <DarkButton type="submit" loading={busy}>Submit request</DarkButton>
          </form>
        </Modal>
      )}
    </Shell>
  )
}
