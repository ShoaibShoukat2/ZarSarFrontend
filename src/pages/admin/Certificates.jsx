import { useOutletContext } from 'react-router-dom'
import { formatDate } from '../../utils'
import { CrudPage, optionize } from './shared'

export default function Certificates() {
  const { lookups } = useOutletContext()
  const today = new Date().toISOString().slice(0, 10)
  return (
    <CrudPage
      title="Certificates"
      path="/admin/certificates/"
      createLabel="Issue certificate"
      empty="No certificates issued."
      defaults={{ user: '', holder_name: '', title: '', citation: '', issued_on: today, serial: '' }}
      fromRow={(row) => ({ ...row, user: String(row.user), issued_on: row.issued_on })}
      toPayload={(form) => ({
        user: form.user,
        holder_name: form.holder_name,
        title: form.title,
        citation: form.citation,
        issued_on: form.issued_on,
        serial: form.serial,
      })}
      fields={[
        { key: 'user', label: 'Member', type: 'select', required: true, options: optionize(lookups.members) },
        { key: 'holder_name', label: 'Holder name' },
        { key: 'title', label: 'Title', required: true },
        { key: 'citation', label: 'Citation', type: 'textarea', required: true },
        { key: 'issued_on', label: 'Issued on', type: 'date', required: true },
        { key: 'serial', label: 'Serial (auto if blank)' },
      ]}
      columns={[
        { label: 'Serial', render: (row) => <strong>{row.serial}</strong> },
        { label: 'Holder', render: (row) => row.holder_name || row.user_name },
        { label: 'Title', key: 'title' },
        { label: 'Issued', render: (row) => formatDate(row.issued_on) },
      ]}
    />
  )
}
