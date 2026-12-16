import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import api from '../../api'
import { errorText, formatDate } from '../../utils'
import { Field, Modal } from '../../components/ui'
import { HouseTable, RowActions, StatusPill, Toolbar, memberLabel, useList } from './shared'

export default function AdminReviews() {
  const { lookups, refresh } = useOutletContext()
  const list = useList('/admin/reviews/')
  const [note, setNote] = useState('')
  const [reject, setReject] = useState(null)
  const [rejectNote, setRejectNote] = useState('')
  const [form, setForm] = useState(null)

  async function act(row, kind) {
    list.setBusy(true)
    list.setError('')
    try {
      if (kind === 'approve') await api.post(`/admin/reviews/${row.id}/approve/`)
      else await api.post(`/admin/reviews/${row.id}/reject/`, { note: rejectNote })
      setReject(null)
      setRejectNote('')
      setNote(kind === 'approve' ? 'Review is now public.' : 'Review sent back to the member.')
      await list.load()
      refresh?.()
    } catch (err) {
      list.setError(errorText(err))
    } finally {
      list.setBusy(false)
    }
  }

  async function create(event) {
    event.preventDefault()
    list.setBusy(true)
    list.setError('')
    try {
      await api.post('/admin/reviews/', {
        user: Number(form.user),
        rating: Number(form.rating),
        body: form.body.trim(),
      })
      setForm(null)
      setNote('Review added. Approve it to publish. Any older public review from this member comes down.')
      await list.load()
      refresh?.()
    } catch (err) {
      list.setError(errorText(err))
    } finally {
      list.setBusy(false)
    }
  }

  async function remove(row) {
    if (!window.confirm('Delete this review?')) return
    try {
      await api.delete(`/admin/reviews/${row.id}/`)
      setNote('Review deleted.')
      await list.load()
      refresh?.()
    } catch (err) {
      list.setError(errorText(err))
    }
  }

  return (
    <section>
      <h1 className="page-title">Reviews</h1>
      {list.error && <p className="form-error">{list.error}</p>}
      {note && <p className="form-ok">{note}</p>}
      <Toolbar
        q={list.q} setQ={list.setQ}
        status={list.status} setStatus={list.setStatus}
        statuses={lookups.review_statuses}
        placeholder="Search member or review"
        onCreate={() => { list.setError(''); setForm({ user: '', rating: '5', body: '' }) }}
        createLabel="Add review"
      />
      <HouseTable
        empty="No reviews yet."
        rows={list.rows}
        columns={[
          { label: 'Member', render: (row) => (
            <div>
              <strong>{memberLabel(row)}</strong>
              <div className="muted">{row.user_email}</div>
            </div>
          ) },
          { label: 'Rating', render: (row) => `${row.rating} / 5` },
          { label: 'Review', render: (row) => <span className="muted">{row.body}</span> },
          { label: 'Status', render: (row) => <StatusPill value={row.status} /> },
          { label: 'When', render: (row) => formatDate(row.created_at) },
          { label: '', narrow: true, render: (row) => (
            <RowActions onDelete={() => remove(row)}>
              {row.status !== 'approved' && (
                <button type="button" className="ghost tiny" onClick={() => act(row, 'approve')}>Approve</button>
              )}
              {row.status !== 'rejected' && (
                <button type="button" className="ghost tiny danger" onClick={() => setReject(row)}>Reject</button>
              )}
            </RowActions>
          ) },
        ]}
      />
      {form && (
        <Modal onClose={() => setForm(null)}>
          <h2 className="page-title" style={{ fontSize: 28 }}>Add a review</h2>
          {list.error && <p className="form-error">{list.error}</p>}
          <form onSubmit={create}>
            <span className="house-label">Member</span>
            <Field as="select" value={form.user} onChange={(event) => setForm({ ...form, user: event.target.value })} required>
              <option value="">Select a member</option>
              {(lookups.members || []).map((member) => (
                <option key={member.id} value={member.id}>{member.full_name || member.email}</option>
              ))}
            </Field>
            <span className="house-label">Rating</span>
            <Field as="select" value={form.rating} onChange={(event) => setForm({ ...form, rating: event.target.value })} required>
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} / 5</option>)}
            </Field>
            <span className="house-label">Review</span>
            <Field as="textarea" rows={4} placeholder="What they said about the bottle" value={form.body} onChange={(event) => setForm({ ...form, body: event.target.value })} required />
            <div className="house-form-actions">
              <button type="button" className="ghost" onClick={() => setForm(null)}>Cancel</button>
              <button type="submit" className="dark-btn" disabled={list.busy}>{list.busy ? 'Saving…' : 'Add review'}</button>
            </div>
          </form>
        </Modal>
      )}
      {reject && (
        <Modal onClose={() => setReject(null)}>
          <h2 className="page-title" style={{ fontSize: 28 }}>Send this review back?</h2>
          <p className="lede" style={{ maxWidth: 'none' }}>The member can rewrite it. Add a short note if you want.</p>
          <label className="field plain is-textarea">
            <textarea
              rows={3}
              placeholder="Note for the member"
              value={rejectNote}
              onChange={(event) => setRejectNote(event.target.value)}
            />
          </label>
          <div className="house-form-actions">
            <button type="button" className="ghost" onClick={() => setReject(null)}>Cancel</button>
            <button type="button" className="house-danger" disabled={list.busy} onClick={() => act(reject, 'reject')}>
              {list.busy ? 'Working…' : 'Send back'}
            </button>
          </div>
        </Modal>
      )}
    </section>
  )
}
