import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import api from '../api'
import { Shell } from '../components/Layout'
import { Aside, Mark } from '../components/visuals'
import { useAuth } from '../context/AuthContext'
import { rise, stagger } from '../motion'
import { errorText, pkr, saveTier } from '../utils'

export default function Shop() {
  const navigate = useNavigate()
  const { user, company } = useAuth()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let live = true
    api.get('/products/')
      .then((response) => { if (live) setProducts(response.data) })
      .catch((err) => { if (live) setError(errorText(err)) })
      .finally(() => { if (live) setLoading(false) })
    return () => { live = false }
  }, [])

  function choose(product) {
    saveTier(product)
    if (!user) navigate('/signup')
    else if (user.account_status === 'under_review') navigate('/review')
    else navigate('/payment')
  }

  return (
    <Shell title="Choose a bottle" nav={user?.account_status === 'approved'}>
      <div className="split">
        <Aside
          kicker={company?.shop_kicker}
          title={company?.shop_title}
          text={company?.shop_aside || products.map((item) => item.description).filter(Boolean).join(' ')}
        />
        <div className="narrow">
          <p className="lede">{company?.shop_lede}</p>
          {error && <p className="form-error" role="alert">{error}</p>}
          {loading && (
            <div className="tier-stack">
              <div className="skeleton" />
              <div className="skeleton" />
            </div>
          )}
          {!loading && products.length === 0 && !error && (
            <p className="center">The house has not listed a bottle yet.</p>
          )}
          <motion.div className="tier-stack" variants={stagger} initial="hidden" animate="show">
            {products.map((product) => (
              <motion.button
                key={product.slug}
                type="button"
                className="tier-card"
                variants={rise}
                onClick={() => choose(product)}
                whileTap={{ scale: 0.985 }}
              >
                <span className="tier-card-inner">
                  <span className="seal" aria-hidden="true" />
                  <span className="tier-name">
                    <i />
                    <h2>{product.name}</h2>
                    <i />
                  </span>
                  <Mark />
                  <p className="byline">{product.notes || company?.house_name}</p>
                  <p className="tier-price">{pkr(product.price, 0)}</p>
                  <span className="tier-volume">{product.volume_ml}ML</span>
                </span>
              </motion.button>
            ))}
          </motion.div>
          <p className="foot-links">
            <Link to="/login">Member login</Link>
            <span aria-hidden="true">·</span>
            <Link to="/about">Our house</Link>
          </p>
        </div>
      </div>
    </Shell>
  )
}
