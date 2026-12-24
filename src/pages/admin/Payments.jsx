import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import api, { mediaUrl } from '../../api'
import { DarkButton, Modal } from '../../components/ui'
import { errorText, formatDate, pkr } from '../../utils'
import { ConfirmModal, HouseTable, RowActions, StatusPill, Toolbar, useList } from './shared'

export default function Payments() {
  const { lookups, refresh } = useOutletContext()
  const list = useList('/admin/payments/')
  const [shot, setShot] = useState(null)
  const [detail, setDetail] = useState(null)
  const [reject, setReject] = useState(null)
  const [note, setNote] = useState('')
  const [rejectNote, setRejectNote] = useState('')

  async function act(row, kind) {
    list.setBusy(true)
    list.setError('')
    try {
      if (kind === 'approve') await api.post(`/admin/payments/${row.id}/approve/`)
      else await api.post(`/admin/payments/${row.id}/reject/`, { note: rejectNote })
      setReject(null)
      setRejectNote('')
      setNote(kind === 'approve' ? 'Payment approved. Referrer credited if due.' : 'Payment rejected.')
      await list.load()
      refresh?.()
    } catch (err) {
      list.setError(errorText(err))
    } finally {
      list.setBusy(false)
    }
  }

  async function remove(row) {
    if (!window.confirm('Delete this payment record?')) return
    try {
      await api.delete(`/admin/payments/${row.id}/`)
      setNote('Payment deleted.')
      await list.load()
      refresh?.()
    } catch (err) {
      list.setError(errorText(err))
    }
  }

  return (
    <section>
      <h1 className="page-title">Payments</h1>
      {list.error && <p className="form-error">{list.error}</p>}
      {note && <p className="form-ok">{note}</p>}
      <Toolbar
        q={list.q} setQ={list.setQ}
        status={list.status} setStatus={list.setStatus}
        statuses={lookups.payment_statuses}
        placeholder="Search transaction, sender, tracking"
      />
      <HouseTable
        className="pay-board"
        empty="No payments submitted."
        rows={list.rows}
        columns={[
          { label: 'Member', render: (row) => (
            <div>
              <strong>{row.member_name || row.member_email}</strong>
              <div className="muted">{row.order_code} · {row.product_name}</div>
              <button type="button" className="pay-details" onClick={() => setDetail(row)}>Details</button>
            </div>
          ) },
          { label: 'Transfer', render: (row) => (
            <div>
              <strong>{row.transaction_id}</strong>
              <div className="muted">{row.sender_name} · {row.sender_number}</div>
            </div>
          ) },
          { label: 'Amount', render: (row) => pkr(row.amount, 0) },
          { label: 'Status', render: (row) => <StatusPill value={row.status} /> },
          { label: 'When', render: (row) => formatDate(row.created_at) },
          { label: '', narrow: true, render: (row) => (
            <RowActions onDelete={() => remove(row)}>
              {row.screenshot_url && <button type="button" className="ghost tiny" onClick={() => setShot(row)}>Receipt</button>}
              {row.status === 'submitted' && (
                <>
                  <button type="button" className="ghost tiny" onClick={() => act(row, 'approve')}>Approve</button>
                  <button type="button" className="ghost tiny danger" onClick={() => setReject(row)}>Reject</button>
                </>
              )}
            </RowActions>
          ) },
        ]}
      />
      {detail && (
        <Modal onClose={() => setDetail(null)}>
          <h2 className="page-title" style={{ fontSize: 28 }}>{detail.member_name || 'Member'}</h2>
          <dl className="detail-list">
            <div><dt>Phone</dt><dd>{detail.member_phone || '—'}</dd></div>
            <div><dt>Email</dt><dd>{detail.member_email || '—'}</dd></div>
            <div><dt>Username</dt><dd>{detail.member_username || '—'}</dd></div>
            <div><dt>Password</dt><dd>Encrypted. It cannot be opened.</dd></div>
            <div><dt>City</dt><dd>{detail.member_city || '—'}</dd></div>
            <div><dt>Address</dt><dd>{detail.member_address || '—'}</dd></div>
            <div><dt>Upliner</dt><dd>{detail.upliner_name || 'No upliner'}</dd></div>
            <div><dt>Upliner email</dt><dd>{detail.upliner_email || '—'}</dd></div>
            <div>
              <dt>Upliner team</dt>
              <dd>
                {detail.upliner_team?.length
                  ? <>
                      <span style={{ fontWeight: 700, color: '#8d7344', display: 'block', marginBottom: 4 }}>
                        {detail.upliner_team.length} member{detail.upliner_team.length === 1 ? '' : 's'}
                      </span>
                      {detail.upliner_team.map((member) => (
                        <span key={member.email}>{member.name} · {member.email}</span>
                      ))}
                    </>
                  : 'No team yet'}
              </dd>
            </div>
          </dl>
          {detail.screenshot_url ? (
            <button type="button" className="detail-shot" onClick={() => { setDetail(null); setShot(detail) }}>
              <img src={mediaUrl(detail.screenshot_url)} alt="Payment screenshot" />
            </button>
          ) : <p className="muted">No payment screenshot.</p>}
          <div className="house-form-actions">
            <button type="button" className="ghost" onClick={() => setDetail(null)}>Close</button>
          </div>
        </Modal>
      )}
      {shot && (
        <Modal wide onClose={() => setShot(null)}>
          <h2 className="page-title" style={{ fontSize: 28 }}>Receipt {shot.transaction_id}</h2>
          <img className="house-receipt" src={mediaUrl(shot.screenshot_url)} alt="Payment screenshot" />
          <p className="center">{shot.sender_name} · {shot.sender_number} · {pkr(shot.amount, 0)}</p>
          <div className="house-form-actions">
            <button type="button" className="ghost" onClick={() => setShot(null)}>Close</button>
            {shot.status === 'submitted' && (
              <>
                <DarkButton type="button" onClick={() => { setShot(null); act(shot, 'approve') }}>Approve</DarkButton>
                <button type="button" className="house-danger" onClick={() => { setShot(null); setReject(shot) }}>Reject</button>
              </>
            )}
          </div>
        </Modal>
      )}
      {reject && (
        <ConfirmModal
          title="Reject this payment?"
          text="The member will be asked to send a clearer receipt. You can add a note."
          onClose={() => setReject(null)}
          onConfirm={() => act(reject, 'reject')}
          busy={list.busy}
          danger
        />
      )}
    </section>
  )
}
