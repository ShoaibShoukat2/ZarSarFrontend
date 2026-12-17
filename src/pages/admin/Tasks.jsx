import { useOutletContext } from 'react-router-dom'
import { pkr } from '../../utils'
import { CrudPage } from './shared'

export default function Tasks() {
  const { refresh } = useOutletContext()
  return (
    <CrudPage
      title="Tasks"
      path="/admin/tasks/"
      createLabel="Add task"
      empty="No daily tasks yet."
      afterSave={refresh}
      defaults={{ code: '', title: '', detail: '', link: '', reward: '0', sort_order: 0, is_active: true }}
      fromRow={(row) => ({ ...row, reward: String(row.reward), sort_order: String(row.sort_order ?? 0) })}
      toPayload={(form) => ({
        code: form.code,
        title: form.title,
        detail: form.detail,
        link: form.link || '',
        reward: form.reward,
        sort_order: Number(form.sort_order || 0),
        is_active: Boolean(form.is_active),
      })}
      fields={[
        { key: 'title', label: 'Title', required: true },
        { key: 'code', label: 'Code' },
        { key: 'detail', label: 'Detail', type: 'textarea', required: true },
        { key: 'link', label: 'Task Link (YouTube / Facebook etc.)', type: 'url' },
        { key: 'reward', label: 'Reward (PKR)', type: 'number', required: true },
        { key: 'sort_order', label: 'Sort order', type: 'number' },
        { key: 'is_active', label: 'Active', type: 'checkbox' },
      ]}
      columns={[
        { label: 'Task', render: (row) => (
          <div>
            <strong>{row.title}</strong>
            <div className="muted">{row.detail}</div>
          </div>
        ) },
        { label: 'Reward', render: (row) => pkr(row.reward, 0) },
        { label: 'Done', render: (row) => row.completions },
        { label: 'Live', render: (row) => <span className={`house-pill ${row.is_active ? 'approved' : 'rejected'}`}>{row.is_active ? 'Live' : 'Hidden'}</span> },
      ]}
    />
  )
}
