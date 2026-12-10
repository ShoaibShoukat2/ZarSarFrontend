import { useMemo, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import api from '../../api'
import { DarkButton, Field } from '../../components/ui'
import { errorText, formatDate } from '../../utils'
import { CrudPage, optionize } from './shared'

export default function Notices() {
  const { lookups } = useOutletContext()
  const [broadcast, setBroadcast] = useState({ title: '', body: '', audience: 'approved' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [note, setNote] = useState('')
  const [stamp, setStamp] = useState(0)

  const fields = useMemo(() => [
    { key: 'user', label: 'Member', type: 'select', required: true, options: optionize(lookups.members) },
    { key: 'title', label: 'Title', required: true },
    { key: 'body', label: 'Message', type: 'textarea', required: true },
    { key: 'is_read', label: 'Marked read', type: 'checkbox' },
  ], [lookups])

  async function send(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setNote('')
    try {
      const { data } = await api.post('/admin/notifications/broadcast/', broadcast)
      setNote(`Sent to ${data.sent} members.`)
      setBroadcast({ title: '', body: '', audience: 'approved' })
      setStamp((value) => value + 1)
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section>
      <h1 className="page-title">Notices</h1>
      <div className="house-panel" style={{ marginBottom: 22 }}>
        <h2>Broadcast</h2>
        {error && <p className="form-error">{error}</p>}
        {note && <p className="form-ok">{note}</p>}
        <form onSubmit={send} className="house-broadcast">
          <Field placeholder="Title" value={broadcast.title} onChange={(event) => setBroadcast({ ...broadcast, title: event.target.value })} required />
          <Field as="textarea" rows={3} placeholder="Message to members" value={broadcast.body} onChange={(event) => setBroadcast({ ...broadcast, body: event.target.value })} required />
          <Field as="select" value={broadcast.audience} onChange={(event) => setBroadcast({ ...broadcast, audience: event.target.value })}>
            <option value="approved">Approved members</option>
            <option value="pending">Pending / in review</option>
            <option value="all">Everyone</option>
          </Field>
          <DarkButton type="submit" loading={busy}>Send broadcast</DarkButton>
        </form>
      </div>
      <CrudPage
        key={stamp}
        title="Notes"
        path="/admin/notifications/"
        createLabel="Send to one"
        empty="No notices yet."
        defaults={{ user: '', title: '', body: '', is_read: false }}
        fromRow={(row) => ({ ...row, user: String(row.user) })}
        toPayload={(form) => ({
          user: form.user,
          title: form.title,
          body: form.body,
          is_read: Boolean(form.is_read),
        })}
        fields={fields}
        columns={[
          { label: 'Member', render: (row) => row.user_name || row.user_email },
          { label: 'Notice', render: (row) => (
            <div>
              <strong>{row.title}</strong>
              <div className="muted">{row.body}</div>
            </div>
          ) },
          { label: 'Read', render: (row) => row.is_read ? 'Yes' : 'No' },
          { label: 'When', render: (row) => formatDate(row.created_at) },
        ]}
      />
    </section>
  )
}
