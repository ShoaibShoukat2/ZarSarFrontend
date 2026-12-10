import { useOutletContext } from 'react-router-dom'
import { pkr } from '../../utils'
import { CrudPage } from './shared'

export default function Products() {
  const { refresh } = useOutletContext()
  return (
    <CrudPage
      title="Products"
      path="/admin/products/"
      createLabel="Add bottle"
      empty="No bottles yet."
      afterSave={refresh}
      defaults={{ name: '', slug: '', price: '', volume_ml: '', notes: '', description: '', sort_order: 0, is_active: true }}
      fromRow={(row) => ({ ...row, price: String(row.price), volume_ml: String(row.volume_ml), sort_order: String(row.sort_order ?? 0) })}
      toPayload={(form) => ({
        name: form.name,
        slug: form.slug,
        price: form.price,
        volume_ml: Number(form.volume_ml),
        notes: form.notes,
        description: form.description,
        sort_order: Number(form.sort_order || 0),
        is_active: Boolean(form.is_active),
      })}
      fields={[
        { key: 'name', label: 'Name', required: true },
        { key: 'slug', label: 'Slug' },
        { key: 'price', label: 'Price (PKR)', type: 'number', required: true },
        { key: 'volume_ml', label: 'Volume (ml)', type: 'number', required: true },
        { key: 'notes', label: 'Notes' },
        { key: 'description', label: 'Description', type: 'textarea' },
        { key: 'sort_order', label: 'Sort order', type: 'number' },
        { key: 'is_active', label: 'Visible in shop', type: 'checkbox' },
      ]}
      columns={[
        { label: 'Bottle', render: (row) => <strong>{row.name}</strong> },
        { label: 'Volume', render: (row) => `${row.volume_ml} ml` },
        { label: 'Price', render: (row) => pkr(row.price, 0) },
        { label: 'Shop', render: (row) => <span className={`house-pill ${row.is_active ? 'approved' : 'rejected'}`}>{row.is_active ? 'Live' : 'Hidden'}</span> },
        { label: 'Notes', key: 'notes' },
      ]}
    />
  )
}
