import { useCallback, useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import api from '../../api'
import { DarkButton, Field, Modal } from '../../components/ui'
import { errorText, pkr, statusLabel } from '../../utils'

export function StatusPill({ value }) {
  const key = String(value || 'unknown')
  return <span className={`house-pill ${key}`}>{statusLabel(key)}</span>
}

export function memberLabel(row) {
  if (!row) return 'Member'
  return row.full_name || row.user_name || row.email || row.user_email || `#${row.id}`
}

export function money(value, digits = 0) {
  return pkr(value, Number(value) % 1 === 0 ? digits : 2)
}

export function useList(path) {
  const [rows, setRows] = useState(null)
  const [error, setError] = useState('')
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    const params = {}
    if (q.trim()) params.q = q.trim()
    if (status) params.status = status
    const { data } = await api.get(path, { params })
    setRows(data)
  }, [path, q, status])

  useEffect(() => {
    let live = true
    setError('')
    load().catch((err) => { if (live) setError(errorText(err)) })
    return () => { live = false }
  }, [load])

  return { rows, setRows, error, setError, q, setQ, status, setStatus, load, busy, setBusy }
}

export function Toolbar({ q, setQ, placeholder, status, setStatus, statuses, onCreate, createLabel = 'Add' }) {
  return (
    <div className="house-toolbar">
      <label className="house-search">
        <Search size={16} />
        <input value={q} onChange={(event) => setQ(event.target.value)} placeholder={placeholder || 'Search'} />
      </label>
      {statuses && (
        <select className="house-filter" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">All statuses</option>
          {statuses.map((item) => (
            <option key={item.value} value={item.value}>{item.label}</option>
          ))}
        </select>
      )}
      {onCreate && <button type="button" className="house-add" onClick={onCreate}>{createLabel}</button>}
    </div>
  )
}

export function HouseTable({ columns, rows, empty = 'Nothing here yet.', className }) {
  if (!rows) return <div className="skeleton house-skel" />
  if (!rows.length) return <p className="center house-empty">{empty}</p>
  return (
    <div className="house-scroll">
      <table className={['house-table', className].filter(Boolean).join(' ')}>
        <thead>
          <tr>
            {columns.map((col) => <th key={col.key || col.label}>{col.label}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              {columns.map((col) => (
                <td key={col.key || col.label} data-label={col.label || ''} className={col.narrow ? 'narrow' : undefined}>
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function FormFields({ fields, values, setValue }) {
  return fields.map((field) => {
    if (field.type === 'checkbox') {
      return (
        <label className="setting-row" key={field.key}>
          <span>{field.label}</span>
          <button
            type="button"
            className={values[field.key] ? 'toggle on' : 'toggle'}
            aria-pressed={Boolean(values[field.key])}
            onClick={() => setValue(field.key, !values[field.key])}
          >
            <i />
          </button>
        </label>
      )
    }
    if (field.type === 'select') {
      return (
        <div key={field.key}>
          <span className="house-label">{field.label}</span>
          <Field as="select" value={values[field.key] ?? ''} onChange={(event) => setValue(field.key, event.target.value)} required={field.required}>
            <option value="">{field.placeholder || `Select ${field.label.toLowerCase()}`}</option>
            {(field.options || []).map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </Field>
        </div>
      )
    }
    if (field.type === 'textarea') {
      return (
        <div key={field.key}>
          <span className="house-label">{field.label}</span>
          <Field as="textarea" rows={field.rows || 4} placeholder={field.placeholder || field.label} value={values[field.key] ?? ''} onChange={(event) => setValue(field.key, event.target.value)} required={field.required} />
        </div>
      )
    }
    return (
      <div key={field.key}>
        <span className="house-label">{field.label}</span>
        <Field
          type={field.type || 'text'}
          placeholder={field.placeholder || field.label}
          value={values[field.key] ?? ''}
          onChange={(event) => setValue(field.key, event.target.value)}
          required={field.required}
        />
      </div>
    )
  })
}

export function EditModal({ title, fields, values, setValue, onClose, onSubmit, busy, error, children }) {
  return (
    <Modal wide onClose={onClose}>
      <h2 className="page-title" style={{ fontSize: 30 }}>{title}</h2>
      {error && <p className="form-error">{error}</p>}
      <form onSubmit={onSubmit}>
        <FormFields fields={fields} values={values} setValue={setValue} />
        {children}
        <div className="house-form-actions">
          <button type="button" className="ghost" onClick={onClose}>Cancel</button>
          <DarkButton type="submit" loading={busy}>{values.id ? 'Save changes' : 'Create'}</DarkButton>
        </div>
      </form>
    </Modal>
  )
}

export function ConfirmModal({ title, text, onClose, onConfirm, busy, danger }) {
  return (
    <Modal onClose={onClose}>
      <h2 className="page-title" style={{ fontSize: 28 }}>{title}</h2>
      <p className="lede" style={{ maxWidth: 'none' }}>{text}</p>
      <div className="house-form-actions">
        <button type="button" className="ghost" onClick={onClose}>Cancel</button>
        <button type="button" className={danger ? 'house-danger' : 'dark-btn'} disabled={busy} onClick={onConfirm}>
          {busy ? 'Working…' : 'Confirm'}
        </button>
      </div>
    </Modal>
  )
}

export function RowActions({ onEdit, onDelete, children }) {
  return (
    <div className="house-row-actions">
      {children}
      {onEdit && <button type="button" className="ghost tiny" onClick={onEdit}>Edit</button>}
      {onDelete && <button type="button" className="ghost tiny danger" onClick={onDelete}>Delete</button>}
    </div>
  )
}

export function CrudPage({
  title,
  path,
  columns,
  fields,
  defaults,
  toPayload,
  fromRow,
  statuses,
  createLabel,
  empty,
  extraRowActions,
  afterSave,
}) {
  const list = useList(path)
  const [form, setForm] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [note, setNote] = useState('')

  function setValue(key, value) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function openCreate() {
    setNote('')
    list.setError('')
    setForm({ ...defaults })
  }

  function openEdit(row) {
    setNote('')
    list.setError('')
    setForm(fromRow ? fromRow(row) : { ...row })
  }

  async function save(event) {
    event.preventDefault()
    list.setBusy(true)
    list.setError('')
    try {
      const payload = toPayload ? toPayload(form) : form
      if (form.id) await api.patch(`${path}${form.id}/`, payload)
      else await api.post(path, payload)
      setForm(null)
      setNote(form.id ? 'Saved.' : 'Created.')
      await list.load()
      afterSave?.()
    } catch (err) {
      list.setError(errorText(err))
    } finally {
      list.setBusy(false)
    }
  }

  async function remove() {
    list.setBusy(true)
    list.setError('')
    try {
      await api.delete(`${path}${confirm.id}/`)
      setConfirm(null)
      setNote('Deleted.')
      await list.load()
      afterSave?.()
    } catch (err) {
      list.setError(errorText(err))
    } finally {
      list.setBusy(false)
    }
  }

  const tableColumns = useMemo(() => [
    ...columns,
    {
      key: 'actions',
      label: '',
      narrow: true,
      render: (row) => (
        <RowActions onEdit={() => openEdit(row)} onDelete={() => setConfirm(row)}>
          {extraRowActions?.(row, list)}
        </RowActions>
      ),
    },
  ], [columns, extraRowActions, list])

  return (
    <section>
      <h1 className="page-title">{title}</h1>
      {list.error && <p className="form-error">{list.error}</p>}
      {note && <p className="form-ok">{note}</p>}
      <Toolbar
        q={list.q}
        setQ={list.setQ}
        status={list.status}
        setStatus={list.setStatus}
        statuses={statuses}
        onCreate={openCreate}
        createLabel={createLabel}
        placeholder={`Search ${title.toLowerCase()}`}
      />
      <HouseTable columns={tableColumns} rows={list.rows} empty={empty} />
      {form && (
        <EditModal
          title={form.id ? `Edit ${title.slice(0, -1)}` : `New ${title.slice(0, -1)}`}
          fields={typeof fields === 'function' ? fields(form) : fields}
          values={form}
          setValue={setValue}
          onClose={() => setForm(null)}
          onSubmit={save}
          busy={list.busy}
          error={list.error}
        />
      )}
      {confirm && (
        <ConfirmModal
          title="Delete this record?"
          text="This cannot be undone."
          onClose={() => setConfirm(null)}
          onConfirm={remove}
          busy={list.busy}
          danger
        />
      )}
    </section>
  )
}

export function optionize(rows, labelKeys = ['full_name', 'name', 'title']) {
  return (rows || []).map((row) => ({
    value: String(row.id),
    label: labelKeys.map((key) => row[key]).find(Boolean) || row.email || `#${row.id}`,
  }))
}
