import { useEffect, useState } from 'react'
import api from '../api'
import { Shell } from '../components/Layout'
import { useAuth } from '../context/AuthContext'
import { pkr, waLink } from '../utils'

export default function About() {
  const { user, company } = useAuth()
  const [products, setProducts] = useState([])
  const rate = company?.commission_rate ? Number(company.commission_rate) : null
  const chat = waLink(company)

  useEffect(() => {
    api.get('/products/').then((response) => setProducts(response.data)).catch(() => {})
  }, [])

  const chooseLine = products.length
    ? products.map((item) => `${item.name} at ${pkr(item.price, 0)}`).join(' or ') + '.'
    : ''

  return (
    <Shell title="About the house" nav={user?.account_status === 'approved'}>
      <div className="narrow">
        <p className="page-kicker center">{company?.house_name}</p>
        <h1 className="page-title">{company?.tagline}</h1>
        <div className="review-copy" style={{ marginBottom: 22 }}>
          {company?.about_intro && <p>{company.about_intro}</p>}
          {company?.about_network && <p>{company.about_network}</p>}
        </div>
        <div className="steps">
          {chooseLine && <div className="step"><b>1</b><div><h3>Choose</h3><p>{chooseLine}</p></div></div>}
          {company?.step_transfer && <div className="step"><b>2</b><div><h3>Transfer</h3><p>{company.step_transfer}</p></div></div>}
          {company?.step_dispatch && <div className="step"><b>3</b><div><h3>Dispatch</h3><p>{company.step_dispatch}</p></div></div>}
        </div>
        {rate != null && (
          <p className="lede" style={{ marginTop: 22, maxWidth: 420 }}>
            The current referral share is {rate}% of a verified order placed through your link.
          </p>
        )}
        {chat && <a className="dark-btn" href={chat} target="_blank" rel="noreferrer">WhatsApp the house</a>}
      </div>
    </Shell>
  )
}
