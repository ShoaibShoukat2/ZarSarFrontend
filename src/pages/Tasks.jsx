import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import api from '../api'
import { Shell } from '../components/Layout'
import { errorText, pkr } from '../utils'

export default function Tasks() {
  const [tasks, setTasks] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(null)

  useEffect(() => {
    api.get('/tasks/').then((response) => setTasks(response.data)).catch((err) => setError(errorText(err)))
  }, [])

  async function complete(id) {
    setBusy(id)
    setError('')
    try {
      const { data } = await api.post(`/tasks/${id}/complete/`)
      setTasks(data)
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(null)
    }
  }

  const done = tasks?.filter((task) => task.completed).length || 0
  const total = tasks?.length || 0

  return (
    <Shell title="Daily tasks" nav>
      <h1 className="page-title">Daily Tasks</h1>
      {error && <p className="form-error">{error}</p>}
      {tasks && (
        <>
          <p className="center" style={{ color: '#8d7344' }}>{done} of {total} complete</p>
          <div className="meter" aria-hidden="true"><span style={{ width: `${total ? (done / total) * 100 : 0}%` }} /></div>
          {tasks.map((task) => (
            <article className="task-card" key={task.id}>
              <div>
                <h3>{task.title}</h3>
                <p>{task.detail}</p>
                <small style={{ textAlign: 'left' }}>{pkr(task.reward, 0)} reward</small>
              </div>
              {task.completed ? (
                <button className="mini-btn done" type="button" disabled><Check size={14} /> Done</button>
              ) : (
                <button className="mini-btn" type="button" disabled={busy === task.id} onClick={() => complete(task.id)}>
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
