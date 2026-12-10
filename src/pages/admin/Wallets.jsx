import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import api from '../../api'
import { Field } from '../../components/ui'
import { errorText, pkr } from '../../utils'
import { EditModal, HouseTable, RowActions, Toolbar, useList } from './shared'

export default function Wallets() {
  const { refresh } = useOutletContext()
  const list = useList('/admin/wallets/')
  const [form, setForm] = useState(null)
  const [note, setNote] = useState('')

  function setValue(key, value) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function save(event) {
    event.preventDefault()
    list.setBusy(true)
    list.setError('')
    try {
      await api.patch(`/admin/wallets/${form.id}/`, {
        adjust_balance: form.adjust_balance || undefined,
        adjust_reward: form.adjust_reward || undefined,
        note: form.note,
      })
      setForm(null)
      setNote('Pocket updated.')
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
      <h1 className="page-title">Wallets</h1>
      {list.error && <p className="form-error">{list.error}</p>}
      {note && <p className="form-ok">{note}</p>}
      <Toolbar q={list.q} setQ={list.setQ} placeholder="Search member" />
      <HouseTable
        empty="No wallets yet."
        rows={list.rows}
        columns={[
          { label: 'Member', render: (row) => (
            <div>
              <strong>{row.user_name || row.user_email}</strong>
              <div className="muted">{row.user_email}</div>
            </div>
          ) },
          { label: 'Balance', render: (row) => pkr(row.balance) },
          { label: 'Earned', render: (row) => pkr(row.total_earned) },
          { label: 'Withdrawn', render: (row) => pkr(row.total_withdrawn) },
          { label: 'Reward', render: (row) => pkr(row.reward) },
          { label: '', narrow: true, render: (row) => (
            <RowActions onEdit={() => setForm({ id: row.id, name: row.user_name || row.user_email, adjust_balance: '', adjust_reward: '', note: '' })} />
          ) },
        ]}
      />
      {form && (
        <EditModal
          title={`Adjust ${form.name}`}
          fields={[]}
          values={form}
          setValue={setValue}
          onClose={() => setForm(null)}
          onSubmit={save}
          busy={list.busy}
          error={list.error}
        >
          <p className="lede" style={{ textAlign: 'left', maxWidth: 'none' }}>
            Use a positive amount to credit, or a negative amount to deduct. The member is notified.
          </p>
          <span className="house-label">Adjust balance</span>
          <Field placeholder="e.g. 500 or -200" value={form.adjust_balance} onChange={(event) => setValue('adjust_balance', event.target.value)} />
          <span className="house-label">Adjust reward</span>
          <Field placeholder="e.g. 200" value={form.adjust_reward} onChange={(event) => setValue('adjust_reward', event.target.value)} />
          <span className="house-label">Note to member</span>
          <Field as="textarea" rows={3} placeholder="Optional message" value={form.note} onChange={(event) => setValue('note', event.target.value)} />
        </EditModal>
      )}
    </section>
  )
}
