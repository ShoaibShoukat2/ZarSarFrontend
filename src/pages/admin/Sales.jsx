import { useOutletContext } from 'react-router-dom'
import { formatDate, pkr } from '../../utils'
import { CrudPage, optionize } from './shared'

export default function Sales() {
  const { lookups, refresh } = useOutletContext()
  return (
    <CrudPage
      title="Sales"
      path="/admin/sales/"
      createLabel="Add sale"
      empty="No referral sales yet."
      afterSave={refresh}
      defaults={{ seller: '', buyer_name: '', buyer_city: '', product_name: '', order_amount: '', commission: '', credit_wallet: true }}
      fromRow={(row) => ({
        ...row,
        seller: String(row.seller),
        order_amount: String(row.order_amount),
        commission: String(row.commission),
        credit_wallet: false,
      })}
      toPayload={(form) => ({
        seller: form.seller,
        buyer_name: form.buyer_name,
        buyer_city: form.buyer_city,
        product_name: form.product_name,
        order_amount: form.order_amount,
        commission: form.commission,
        credit_wallet: form.id ? false : Boolean(form.credit_wallet),
      })}
      fields={[
        { key: 'seller', label: 'Seller', type: 'select', required: true, options: optionize(lookups.members) },
        { key: 'buyer_name', label: 'Buyer name', required: true },
        { key: 'buyer_city', label: 'Buyer city' },
        { key: 'product_name', label: 'Bottle', required: true },
        { key: 'order_amount', label: 'Order amount', type: 'number', required: true },
        { key: 'commission', label: 'Commission', type: 'number', required: true },
        { key: 'credit_wallet', label: 'Credit seller pocket', type: 'checkbox' },
      ]}
      columns={[
        { label: 'Seller', render: (row) => row.seller_name || row.seller_email },
        { label: 'Buyer', render: (row) => `${row.buyer_name}${row.buyer_city ? ` · ${row.buyer_city}` : ''}` },
        { label: 'Bottle', key: 'product_name' },
        { label: 'Order', render: (row) => pkr(row.order_amount, 0) },
        { label: 'Commission', render: (row) => pkr(row.commission, 0) },
        { label: 'When', render: (row) => formatDate(row.created_at) },
      ]}
    />
  )
}
