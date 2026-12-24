import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import api from '../../api'
import { errorText, formatDate, pkr } from '../../utils'
import { Modal } from '../../components/ui'
import { HouseTable, RowActions, StatusPill, Toolbar, useList } from './shared'

export default function Withdrawals() {
  const { lookups, refresh } = useOutletContext()
  const list = useList('/admin/withdrawals/')
  const [note, setNote] = useState('')
  const [team, setTeam] = useState(null)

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

  const totalTeamSales = (rows) => rows?.reduce((sum, m) => sum + (m.sales || 0), 0) || 0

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
              {row.team_sales?.length > 0 && (
                <button
                  type="button"
                  className="ghost tiny"
                  style={{ marginTop: 4 }}
                  onClick={() => setTeam(row)}
                >
                  Team: {row.team_sales.length} · {totalTeamSales(row.team_sales)} sales
                </button>
              )}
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

      {team && (
        <Modal onClose={() => setTeam(null)}>
          <h2 className="page-title" style={{ fontSize: 26 }}>
            {team.user_name || team.user_email} — Team Sales
          </h2>
          <p className="lede" style={{ maxWidth: 'none', marginBottom: 16 }}>
            {team.team_sales.length} team member{team.team_sales.length === 1 ? '' : 's'} ·{' '}
            <strong>{totalTeamSales(team.team_sales)} total sales</strong>
          </p>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(176,137,72,.3)', textAlign: 'left' }}>
                <th style={{ padding: '6px 8px', color: '#8d7344', fontWeight: 600 }}>Member</th>
                <th style={{ padding: '6px 8px', color: '#8d7344', fontWeight: 600, textAlign: 'right' }}>Sales</th>
              </tr>
            </thead>
            <tbody>
              {team.team_sales.map((m) => (
                <tr key={m.email} style={{ borderBottom: '1px solid rgba(176,137,72,.12)' }}>
                  <td style={{ padding: '8px 8px' }}>
                    <strong>{m.name}</strong>
                    <div style={{ fontSize: 12, color: '#8d7344' }}>{m.email}</div>
                  </td>
                  <td style={{ padding: '8px 8px', textAlign: 'right', fontWeight: 700, fontSize: 16 }}>
                    {m.sales}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="house-form-actions" style={{ marginTop: 16 }}>
            <button type="button" className="ghost" onClick={() => setTeam(null)}>Close</button>
          </div>
        </Modal>
      )}
    </section>
  )
}
