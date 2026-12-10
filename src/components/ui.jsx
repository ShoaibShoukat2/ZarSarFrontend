import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useReducedMotion } from 'framer-motion'
import { Logo } from './visuals'
import { pkr } from '../utils'

export function Field({ icon: Icon, trailing, as, children, ...props }) {
  const Tag = as || 'input'
  const classes = ['field', trailing ? 'has-trail' : '', Icon ? '' : 'plain', Tag !== 'input' ? `is-${Tag}` : ''].filter(Boolean).join(' ')
  return (
    <label className={classes}>
      {Icon && <Icon className="field-icon" strokeWidth={1.5} />}
      {Tag === 'select' ? <select {...props}>{children}</select> : <Tag {...props} />}
      {trailing && <span className="field-trail">{trailing}</span>}
    </label>
  )
}

export function DarkButton({ children, loading, ...props }) {
  return (
    <button className="dark-btn" disabled={loading || props.disabled} {...props}>
      {loading && <span className="spinner" aria-hidden="true" />}
      {children}
    </button>
  )
}

export function Loader() {
  return (
    <div className="loader-screen">
      <Logo />
    </div>
  )
}

export function Modal({ children, onClose, bare = false, wide = false }) {
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [onClose])

  return createPortal(
    <div className="modal-back" onClick={onClose} role="presentation">
      <div
        className={['modal-panel', bare ? 'bare' : '', wide ? 'wide' : ''].filter(Boolean).join(' ')}
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {children}
      </div>
    </div>,
    document.body,
  )
}

export function CountUp({ value, digits = 2 }) {
  const reduce = useReducedMotion()
  const target = Number(value || 0)
  const [amount, setAmount] = useState(reduce ? target : 0)

  useEffect(() => {
    if (reduce) {
      setAmount(target)
      return undefined
    }
    let frame
    const started = performance.now()
    const tick = (now) => {
      const progress = Math.min(1, (now - started) / 850)
      const eased = 1 - (1 - progress) ** 3
      setAmount(target * eased)
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target, reduce])

  return pkr(amount, digits)
}
