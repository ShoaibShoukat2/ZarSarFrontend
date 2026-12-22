import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Check, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react'
import api from '../api'
import logoUrl from '../assets/logo.png'
import { Shell } from '../components/Layout'
import { errorText, pkr } from '../utils'

const ORDER = ['youtube', 'facebook', 'snapchat', 'tiktok']
const OPENED_KEY = 'zarsar_promo_opened'

const COPY = {
  youtube: { name: 'YouTube', verb: 'Watch & like', hint: 'Open the video, leave a like, then mark it done.' },
  facebook: { name: 'Facebook', verb: 'Like the post', hint: 'Open the post, leave a like, then mark it done.' },
  snapchat: { name: 'Snapchat', verb: 'Like the story', hint: 'Open the story, leave a like, then mark it done.' },
  tiktok: { name: 'TikTok', verb: 'Like the clip', hint: 'Open the clip, leave a like, then mark it done.' },
}

const DUST = [
  [8, 16, 2, 0], [22, 78, 1.4, 1.1], [78, 12, 1.8, .4], [88, 42, 2.2, 1.6],
  [14, 48, 1.2, .8], [64, 70, 1.6, 2.1], [48, 8, 1.1, 1.4], [92, 68, 1.5, .3],
  [36, 28, 1, 1.8], [70, 34, 1.3, 2.4], [18, 88, 1.7, .6], [82, 86, 1.2, 1.9],
]

function readOpened() {
  try {
    return JSON.parse(sessionStorage.getItem(OPENED_KEY) || '{}')
  } catch {
    return {}
  }
}

function writeOpened(map) {
  sessionStorage.setItem(OPENED_KEY, JSON.stringify(map))
}

function sortTasks(tasks) {
  return [...tasks].sort((a, b) => {
    const ai = ORDER.indexOf(a.code)
    const bi = ORDER.indexOf(b.code)
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi)
  })
}

function FacebookMark() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <linearGradient id="zs-fb" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b9bff" />
          <stop offset="1" stopColor="#0d5bd6" />
        </linearGradient>
      </defs>
      <rect x="6" y="6" width="108" height="108" rx="30" fill="url(#zs-fb)" />
      <path fill="#fff" d="M66.8 96V64.4h10.6l1.6-12.3H66.8V44.3c0-3.6 1-6 6.1-6H79.4V27.4c-1.1-.2-5-.5-9.5-.5-9.4 0-15.8 5.7-15.8 16.2v9H43.4v12.3h10.7V96h12.7z" />
    </svg>
  )
}

function TikTokMark() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <rect x="6" y="6" width="108" height="108" rx="30" fill="#0a0a0a" />
      <g transform="translate(-3.2 1.4)" opacity=".95">
        <path fill="#25f4ee" d="M70.2 28.5v36.4a13.4 13.4 0 1 1-9.2-12.7V40.4A25.8 25.8 0 0 0 84 48.6V28.5h-13.8z" />
      </g>
      <g transform="translate(3.2 -1.2)" opacity=".95">
        <path fill="#fe2c55" d="M70.2 28.5v36.4a13.4 13.4 0 1 1-9.2-12.7V40.4A25.8 25.8 0 0 0 84 48.6V28.5h-13.8z" />
      </g>
      <path fill="#fff" d="M70.2 28.5v36.4a13.4 13.4 0 1 1-9.2-12.7V40.4A25.8 25.8 0 0 0 84 48.6V28.5h-13.8z" />
    </svg>
  )
}

function SnapchatMark() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <rect x="6" y="6" width="108" height="108" rx="30" fill="#fffc00" />
      <path fill="#fff" stroke="#111" strokeWidth="3.2" strokeLinejoin="round" d="M60 24c11.4 0 18.6 8.2 18.6 19.8 0 5.2.8 8.6 2.4 11.2 1.6.6 4.2 1.2 6.8 2.2 3 .12 3.6 3.2 2.4 5.2-2 3.6-6.2 4.6-8.8 5.6-1 .4-1.4 1.4-.8 2.8 1.2 3.4 4.2 6 7.8 7.6 2 .8 2.4 2.6 1.4 4.2-2.6 3.6-8.2 4.2-11.8 3.2-1.6-.4-3 .2-4.2 1.4-2.6 3.2-6.8 5.2-14.4 5.2s-11.8-2-14.4-5.2c-1.2-1.2-2.6-1.8-4.2-1.4-3.6 1-9.2.4-11.8-3.2-1-1.6-.6-3.4 1.4-4.2 3.6-1.6 6.6-4.2 7.8-7.6.6-1.4.2-2.4-.8-2.8-2.6-1-6.8-2-8.8-5.6-1.2-2-.6-4 2.4-5.2 2.6-1 5.2-1.6 6.8-2.2 1.6-2.6 2.4-6 2.4-11.2C41.4 32.2 48.6 24 60 24z" />
    </svg>
  )
}

function YouTubeMark() {
  return (
    <svg viewBox="0 0 140 100" aria-hidden="true">
      <defs>
        <linearGradient id="zs-yt" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff2a4a" />
          <stop offset="1" stopColor="#d4002a" />
        </linearGradient>
      </defs>
      <rect x="4" y="8" width="132" height="84" rx="28" fill="url(#zs-yt)" />
      <path d="M58 32.5 L92 50 L58 67.5 Z" fill="#fff" />
    </svg>
  )
}

function PlatformMark({ code }) {
  if (code === 'facebook') return <FacebookMark />
  if (code === 'tiktok') return <TikTokMark />
  if (code === 'snapchat') return <SnapchatMark />
  if (code === 'youtube') return <YouTubeMark />
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <rect x="6" y="6" width="108" height="108" rx="30" fill="#c6a15a" />
      <path fill="#1a140c" d="M60 34l8.4 17.2 19 2.8-13.7 13.4 3.2 18.8L60 77.4 43.1 86.2l3.2-18.8L32.6 54l19-2.8z" />
    </svg>
  )
}

function MiniMark({ code }) {
  return (
    <span className={`promo-mini promo-mini-${code || 'plain'}`}>
      <PlatformMark code={code} />
    </span>
  )
}

export default function Tasks() {
  const reduce = useReducedMotion()
  const [pack, setPack] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [index, setIndex] = useState(0)
  const [dir, setDir] = useState(1)
  const [opened, setOpened] = useState(readOpened)
  const [burst, setBurst] = useState(false)
  const [celebrate, setCelebrate] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    api.get('/tasks/')
      .then((response) => {
        const next = response.data
        setPack(next)
        const list = sortTasks(next.tasks || [])
        const firstOpen = list.findIndex((task) => !task.completed)
        setIndex(firstOpen === -1 ? 0 : firstOpen)
        setReady(true)
      })
      .catch((err) => {
        setError(errorText(err))
        setReady(true)
      })
  }, [])

  const tasks = useMemo(() => sortTasks(pack?.tasks || []), [pack])
  const task = tasks[index]
  const done = tasks.filter((item) => item.completed).length
  const total = tasks.length
  const allDone = total > 0 && done === total
  const copy = COPY[task?.code] || { name: task?.title || 'Task', verb: 'Complete', hint: task?.detail || 'Finish this promotion, then mark it done.' }
  const hasOpened = Boolean(task && (opened[task.id] || !task.link))

  function go(step) {
    if (!tasks.length) return
    setDir(step)
    setIndex((current) => (current + step + tasks.length) % tasks.length)
  }

  function markOpened(id) {
    setOpened((current) => {
      const next = { ...current, [id]: true }
      writeOpened(next)
      return next
    })
  }

  function openLink() {
    if (!task?.link) return
    markOpened(task.id)
    window.open(task.link, '_blank', 'noopener,noreferrer')
  }

  async function complete() {
    if (!task || task.completed || !pack?.open || busy) return
    setBusy(true)
    setError('')
    try {
      const { data } = await api.post(`/tasks/${task.id}/complete/`)
      setPack(data)
      setBurst(true)
      window.setTimeout(() => setBurst(false), 900)
      const list = sortTasks(data.tasks || [])
      const nextOpen = list.findIndex((item) => !item.completed)
      if (nextOpen === -1) {
        setCelebrate(true)
        window.setTimeout(() => setCelebrate(false), 2400)
      } else {
        window.setTimeout(() => {
          setDir(1)
          setIndex(nextOpen)
        }, reduce ? 0 : 520)
      }
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  function onPrimary() {
    if (!task || task.completed || !pack?.open) return
    if (task.link && !hasOpened) {
      openLink()
      return
    }
    complete()
  }

  const slide = {
    enter: (direction) => ({ opacity: 0, x: reduce ? 0 : direction * 56, scale: reduce ? 1 : 0.94 }),
    center: { opacity: 1, x: 0, scale: 1 },
    exit: (direction) => ({ opacity: 0, x: reduce ? 0 : direction * -56, scale: reduce ? 1 : 0.94 }),
  }

  return (
    <Shell title="ZarSar Promotion" nav stage>
      <section className="promo-stage">
        <div className="promo-grain" aria-hidden="true" />
        <div className={`promo-aura promo-aura-${task?.code || 'gold'}`} aria-hidden="true" />
        {DUST.map(([left, top, size, delay], dustIndex) => (
          <span
            key={dustIndex}
            className="promo-dust"
            style={{ left: `${left}%`, top: `${top}%`, width: size, height: size, animationDelay: `${delay}s` }}
          />
        ))}

        <motion.div
          className="promo-logo"
          initial={reduce ? false : { opacity: 0, y: -18, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <img src={logoUrl} alt="ZarSar" />
          <span className="promo-sheen" style={{ WebkitMaskImage: `url(${logoUrl})`, maskImage: `url(${logoUrl})` }} />
        </motion.div>

        {!ready && (
          <div className="promo-wait" aria-live="polite">
            <span className="promo-wait-orb" />
            <p>Opening today’s promotions</p>
          </div>
        )}

        {ready && tasks.length === 0 && (
          <p className="promo-empty">No promotions are live today.</p>
        )}

        {ready && task && (
          <>
            <div className="promo-rail" role="tablist" aria-label="Promotion platforms">
              {tasks.map((item, itemIndex) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={itemIndex === index}
                  className={['promo-rail-btn', item.completed ? 'is-done' : '', itemIndex === index ? 'is-on' : ''].filter(Boolean).join(' ')}
                  onClick={() => {
                    setDir(itemIndex > index ? 1 : -1)
                    setIndex(itemIndex)
                  }}
                >
                  {item.completed ? <Check size={14} strokeWidth={2.6} /> : <MiniMark code={item.code} />}
                  <span>{COPY[item.code]?.name || item.title}</span>
                </button>
              ))}
            </div>

            <div className="promo-hero">
              <button className="promo-arrow" type="button" onClick={() => go(-1)} aria-label="Previous platform">
                <ChevronLeft size={22} />
              </button>

              <AnimatePresence mode="wait" custom={dir}>
                <motion.div
                  key={task.id}
                  className="promo-slide"
                  custom={dir}
                  variants={slide}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                  drag={reduce ? false : 'x'}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.16}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -56) go(1)
                    if (info.offset.x > 56) go(-1)
                  }}
                >
                  <button
                    type="button"
                    className={[
                      'promo-icon',
                      `promo-icon-${task.code || 'plain'}`,
                      task.completed ? 'is-done' : '',
                      busy ? 'is-busy' : '',
                      burst ? 'is-burst' : '',
                    ].filter(Boolean).join(' ')}
                    onClick={onPrimary}
                    disabled={busy || (!pack?.open && !task.completed)}
                    aria-label={task.completed ? `${copy.name} done` : `${copy.verb} on ${copy.name}`}
                  >
                    <span className="promo-icon-glow" aria-hidden="true" />
                    <span className="promo-icon-ring" aria-hidden="true" />
                    <span className="promo-icon-art">
                      {task.completed ? <Check size={54} strokeWidth={2.4} /> : <PlatformMark code={task.code} />}
                    </span>
                  </button>
                </motion.div>
              </AnimatePresence>

              <button className="promo-arrow" type="button" onClick={() => go(1)} aria-label="Next platform">
                <ChevronRight size={22} />
              </button>
            </div>

            <motion.div
              className="promo-copy"
              key={`copy-${task.id}`}
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
            >
              <p className="promo-kicker">{copy.name}</p>
              <h1>{task.completed ? 'Liked today' : copy.verb}</h1>
              <p>{task.completed ? 'This promotion is complete for today.' : (task.detail || copy.hint)}</p>
            </motion.div>

            <div className="promo-actions">
              {task.link && !task.completed && hasOpened && (
                <button className="promo-ghost" type="button" onClick={openLink}>
                  <ExternalLink size={16} />
                  Open {copy.name} again
                </button>
              )}
              <button
                className={['promo-cta', task.completed ? 'is-done' : ''].filter(Boolean).join(' ')}
                type="button"
                disabled={!pack?.open || task.completed || busy}
                onClick={onPrimary}
              >
                {task.completed
                  ? 'Done for today'
                  : busy
                    ? 'Saving…'
                    : !pack?.open
                      ? 'Period ended'
                      : task.link && !hasOpened
                        ? `Open ${copy.name}`
                        : 'Mark as done'}
              </button>
            </div>
          </>
        )}

        {error && <p className="form-error">{error}</p>}

        {pack && (
          <div className="promo-meter">
            <div className="promo-meter-bar" aria-hidden="true">
              <span style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
            </div>
            <p className="promo-note">
              {allDone
                ? (pack.paid_today ? `All done · ${pkr(pack.daily_amount, 0)} added today` : 'All promotions complete')
                : `${pack.rank_label} · ${pack.open ? `${pack.days_left} days left` : 'Task period ended'} · ${done} of ${total}`}
              {!allDone && (pack.paid_today ? ' · paid today' : ` · ${pkr(pack.daily_amount, 0)} when all are done`)}
            </p>
          </div>
        )}

        <AnimatePresence>
          {celebrate && (
            <motion.div
              className="promo-win"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="promo-win-card"
                initial={reduce ? false : { scale: 0.86, y: 16 }}
                animate={{ scale: 1, y: 0 }}
              >
                <span className="promo-win-check"><Check size={28} /></span>
                <strong>Today’s promotions are complete</strong>
                <p>{pkr(pack?.daily_amount, 0)} goes to your wallet.</p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </Shell>
  )
}
