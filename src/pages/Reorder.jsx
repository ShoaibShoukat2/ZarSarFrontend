import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'
import { Shell } from '../components/Layout'
import logoUrl from '../assets/logo.png'
import { useAuth } from '../context/AuthContext'
import { errorText, pkr, saveTier } from '../utils'

export default function Reorder() {
  const navigate = useNavigate()
  const { user, company } = useAuth()
  const [products, setProducts] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/products/').then((response) => setProducts(response.data)).catch((err) => setError(errorText(err)))
  }, [])

  function order(product) {
    saveTier(product)
    navigate('/payment')
  }

  return (
    <Shell title="Re-order" nav>
      <div className="narrow">
        <h1 className="page-title">Re-Order</h1>
        <p className="lede">Quickly place a repeat order.</p>
        {error && <p className="form-error">{error}</p>}
        <div className="tier-stack">
          {products.map((product) => (
            <button key={product.slug} type="button" className="tier-card" onClick={() => order(product)}>
              <span className="tier-card-inner">
                <span className="seal" />
                <span className="tier-name"><i /><h2>{product.name}</h2><i /></span>
                <img className="tier-logo" src={logoUrl} alt="" />
                <p className="byline">{user?.tier?.slug === product.slug ? 'Your current bottle' : (product.notes || company?.house_name)}</p>
                <p className="tier-price">{pkr(product.price, 0)}</p>
                <span className="tier-volume">{product.volume_ml}ML</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </Shell>
  )
}
