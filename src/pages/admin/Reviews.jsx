import { useRef, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import api from '../../api'
import { mediaUrl } from '../../api'
import { errorText, formatDate } from '../../utils'
import { Field, Modal } from '../../components/ui'
import { HouseTable, RowActions, StatusPill, Toolbar, memberLabel, useList } from './shared'

export default function AdminReviews() {
  const { refresh } = useOutletContext()
  const list = useList('/admin/reviews/')
  const [note, setNote] = useState('')
  const [reject, setReject] = useState(null)
  const [rejectNote, setRejectNote] = useState('')
  const [form, setForm] = useState(null)
  const [photoFile, setPhotoFile] = useState(null)
  const [photoPreview, setPhotoPreview] = useState('')
  const fileRef = useRef()

  function pickPhoto(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setPhotoFile(file)
    setPhotoPreview(URL.createObjectURL(file))
  }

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
      const body = new FormData()
      body.append('reviewer_name', form.reviewer_name.trim())
      body.append('rating', Number(form.rating))
      body.append('body', form.body.trim())
      body.append('status', 'approved')
      if (photoFile) body.append('reviewer_photo', photoFile)
      await api.post('/admin/reviews/', body, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      setForm(null)
      setPhotoFile(null)
      setPhotoPreview('')
      setNote('Review added and published.')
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
        statuses={[]}
        placeholder="Search name or review"
        onCreate={() => { list.setError(''); setPhotoFile(null); setPhotoPreview(''); setForm({ reviewer_name: '', rating: '5', body: '' }) }}
        createLabel="Add review"
      />
      <HouseTable
        empty="No reviews yet."
        rows={list.rows}
        columns={[
          { label: 'Reviewer', render: (row) => (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {(row.reviewer_photo || (row.user_email && row.user_name)) && (
                <span style={{ width: 32, height: 32, borderRadius: '50%', overflow: 'hidden', flexShrink: 0, background: '#2a2218', display: 'grid', placeItems: 'center', fontSize: 13 }}>
                  {row.reviewer_photo
                    ? <img src={mediaUrl(row.reviewer_photo)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    : (row.user_name?.[0] || '?')}
                </span>
              )}
              <div>
                <strong>{row.reviewer_name || row.user_name || '—'}</strong>
                {row.user_email && <div className="muted">{row.user_email}</div>}
              </div>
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
            {/* Photo picker */}
            <span className="house-label">Reviewer photo (optional)</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
              <div
                style={{ width: 56, height: 56, borderRadius: '50%', overflow: 'hidden', background: '#2a2218', border: '1px solid rgba(176,137,72,.4)', display: 'grid', placeItems: 'center', flexShrink: 0, cursor: 'pointer' }}
                onClick={() => fileRef.current?.click()}
              >
                {photoPreview
                  ? <img src={photoPreview} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : <span style={{ fontSize: 22, color: '#8d7344' }}>+</span>}
              </div>
              <button type="button" className="ghost" onClick={() => fileRef.current?.click()}>
                {photoFile ? 'Change photo' : 'Upload photo'}
              </button>
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={pickPhoto} />
            </div>

            <span className="house-label">Reviewer name</span>
            <Field placeholder="e.g. Sara K." value={form.reviewer_name} onChange={(e) => setForm({ ...form, reviewer_name: e.target.value })} required />

            <span className="house-label">Rating</span>
            <Field as="select" value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })} required>
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} / 5</option>)}
            </Field>

            <span className="house-label">Review</span>
            <Field as="textarea" rows={4} placeholder="What they said about the bottle" value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} required />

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
