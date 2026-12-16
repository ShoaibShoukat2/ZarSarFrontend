import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import api from '../api'
import { Shell } from '../components/Layout'
import { errorText, pkr } from '../utils'

export default function Tasks() {
  const [pack, setPack] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(null)

  useEffect(() => {
    api.get('/tasks/').then((response) => setPack(response.data)).catch((err) => setError(errorText(err)))
  }, [])

  async function complete(id) {
    setBusy(id)
    setError('')
    try {
      const { data } = await api.post(`/tasks/${id}/complete/`)
      setPack(data)
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(null)
    }
  }

  const tasks = pack?.tasks
  const done = tasks?.filter((task) => task.completed).length || 0
  const total = tasks?.length || 0

  return (
    <Shell title="ZarSar Promotion" nav>
      <h1 className="page-title">ZarSar Promotion</h1>
      {error && <p className="form-error">{error}</p>}
      {tasks && (
        <>
          <p className="center" style={{ color: '#8d7344' }}>
            {pack.rank_label} · {pack.open ? `${pack.days_left} days left` : 'Task period ended'} · {pkr(pack.daily_amount, 0)} for all tasks together today
          </p>
          <p className="center" style={{ color: '#8d7344' }}>{done} of {total} complete{pack.paid_today ? ' · paid today' : ''}</p>
          <div className="meter" aria-hidden="true"><span style={{ width: `${total ? (done / total) * 100 : 0}%` }} /></div>
          {tasks.map((task) => (
            <article className={`task-card task-${task.code || 'plain'}`} key={task.id}>
              <div>
                <h3>{task.title}</h3>
                <p>{task.detail}</p>
                <small>Part of today’s {pkr(pack.daily_amount, 0)}</small>
              </div>
              {task.completed ? (
                <button className="mini-btn done" type="button" disabled><Check size={14} /> Done</button>
              ) : (
                <button className="mini-btn" type="button" disabled={!pack.open || busy === task.id} onClick={() => complete(task.id)}>
                  {busy === task.id ? 'Saving' : 'Mark done'}
                </button>
              )}
            </article>
          ))}
        </>
      )}
    </Shell>
  )
}
