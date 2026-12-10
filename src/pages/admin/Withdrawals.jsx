import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import api from '../../api'
import { errorText, formatDate, pkr } from '../../utils'
import { HouseTable, RowActions, StatusPill, Toolbar, useList } from './shared'

export default function Withdrawals() {
  const { lookups, refresh } = useOutletContext()
  const list = useList('/admin/withdrawals/')
  const [note, setNote] = useState('')

  async function act(row, kind) {
    list.setBusy(true)
    list.setError('')
    try {
      await api.post(`/admin/withdrawals/${row.id}/${kind}/`)
      setNote(kind === 'approve' ? 'Withdrawal approved.' : 'Withdrawal rejected and refunded.')
      await list.load()
      refresh?.()
    } catch (err) {
      list.setError(errorText(err))
    } finally {
      list.setBusy(false)
    }
  }

  async function remove(row) {
    if (!window.confirm('Delete this withdrawal record?')) return
    try {
      await api.delete(`/admin/withdrawals/${row.id}/`)
      setNote('Withdrawal deleted.')
      await list.load()
      refresh?.()
    } catch (err) {
      list.setError(errorText(err))
    }
  }

  return (
    <section>
      <h1 className="page-title">Withdrawals</h1>
      {list.error && <p className="form-error">{list.error}</p>}
      {note && <p className="form-ok">{note}</p>}
      <Toolbar
        q={list.q} setQ={list.setQ}
        status={list.status} setStatus={list.setStatus}
        statuses={lookups.withdrawal_statuses}
        placeholder="Search member, bank, account"
      />
      <HouseTable
        empty="No withdrawal requests."
        rows={list.rows}
        columns={[
          { label: 'Member', render: (row) => (
            <div>
              <strong>{row.user_name || row.user_email}</strong>
              <div className="muted">{row.user_email}</div>
            </div>
          ) },
          { label: 'Amount', render: (row) => pkr(row.amount, 0) },
          { label: 'Bank', render: (row) => (
            <div>
              <strong>{row.bank_name}</strong>
              <div className="muted">{row.account_title} · {row.account_number}</div>
            </div>
          ) },
          { label: 'Status', render: (row) => <StatusPill value={row.status} /> },
          { label: 'When', render: (row) => formatDate(row.created_at) },
          { label: '', narrow: true, render: (row) => (
            <RowActions onDelete={() => remove(row)}>
              {row.status === 'pending' && (
                <>
                  <button type="button" className="ghost tiny" onClick={() => act(row, 'approve')}>Approve</button>
                  <button type="button" className="ghost tiny danger" onClick={() => act(row, 'reject')}>Reject</button>
                </>
              )}
            </RowActions>
          ) },
        ]}
      />
    </section>
  )
}
