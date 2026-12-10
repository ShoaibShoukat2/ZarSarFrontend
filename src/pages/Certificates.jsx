import { useCallback, useEffect, useState } from 'react'
import api from '../api'
import { Shell } from '../components/Layout'
import { Modal } from '../components/ui'
import { Logo } from '../components/visuals'
import { errorText, formatDate } from '../utils'

export default function Certificates() {
  const [rows, setRows] = useState(null)
  const [error, setError] = useState('')
  const [open, setOpen] = useState(null)
  const close = useCallback(() => setOpen(null), [])

  useEffect(() => {
    api.get('/certificates/').then((response) => setRows(response.data)).catch((err) => setError(errorText(err)))
  }, [])

  return (
    <Shell title="Certificates" nav>
      <h1 className="page-title">Certificates</h1>
      {error && <p className="form-error">{error}</p>}
      {rows?.length === 0 && <p className="center">Certificates appear here when the house issues them.</p>}
      {rows?.map((row) => (
        <button className="cert-card" type="button" key={row.id} onClick={() => setOpen(row)}>
          <span>{row.serial}</span>
          <h3>{row.title}</h3>
          <p>{row.citation}</p>
        </button>
      ))}
      {open && (
        <Modal bare onClose={close}>
          <article className="certificate-sheet">
            <Logo />
            <h3>CERTIFICATE</h3>
            <h2>{open.title}</h2>
            <p>Presented to</p>
            <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 32, margin: '4px 0 12px' }}>{open.holder_name}</p>
            <p>{open.citation}</p>
            <p style={{ marginTop: 18, letterSpacing: '.08em' }}>{open.serial} · {formatDate(open.issued_on)}</p>
            <div className="actions no-print">
              <button className="ghost" type="button" onClick={() => window.print()}>Print</button>
              <button className="dark-btn" type="button" style={{ width: 'auto', paddingInline: 18 }} onClick={close}>Close</button>
            </div>
          </article>
        </Modal>
      )}
    </Shell>
  )
}
