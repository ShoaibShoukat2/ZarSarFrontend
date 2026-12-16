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
      defaults={{ name: '', slug: '', price: '', volume_ml: '', notes: '', description: '', sort_order: 0, is_active: true, stock_qty: 0, low_stock: 5 }}
      fromRow={(row) => ({ ...row, price: String(row.price), volume_ml: String(row.volume_ml), sort_order: String(row.sort_order ?? 0), stock_qty: String(row.stock_qty ?? 0), low_stock: String(row.low_stock ?? 5) })}
      toPayload={(form) => ({
        name: form.name,
        slug: form.slug,
        price: form.price,
        volume_ml: Number(form.volume_ml),
        notes: form.notes,
        description: form.description,
        sort_order: Number(form.sort_order || 0),
        is_active: Boolean(form.is_active),
        stock_qty: Number(form.stock_qty || 0),
        low_stock: Number(form.low_stock || 0),
      })}
      fields={[
        { key: 'name', label: 'Name', required: true },
        { key: 'slug', label: 'Slug' },
        { key: 'price', label: 'Price (PKR)', type: 'number', required: true },
        { key: 'volume_ml', label: 'Volume (ml)', type: 'number', required: true },
        { key: 'notes', label: 'Notes' },
        { key: 'description', label: 'Description', type: 'textarea' },
        { key: 'stock_qty', label: 'Remaining stock', type: 'number' },
        { key: 'low_stock', label: 'Low-stock alert', type: 'number' },
        { key: 'sort_order', label: 'Sort order', type: 'number' },
        { key: 'is_active', label: 'Visible in shop', type: 'checkbox' },
      ]}
      columns={[
        { label: 'Bottle', render: (row) => <strong>{row.name}</strong> },
        { label: 'Volume', render: (row) => `${row.volume_ml} ml` },
        { label: 'Price', render: (row) => pkr(row.price, 0) },
        { label: 'Stock', render: (row) => row.stock_qty },
        { label: 'Shop', render: (row) => <span className={`house-pill ${row.is_active ? 'approved' : 'rejected'}`}>{row.is_active ? 'Live' : 'Hidden'}</span> },
        { label: 'Notes', key: 'notes' },
      ]}
    />
  )
}
