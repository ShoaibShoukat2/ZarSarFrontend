import { useEffect, useState } from 'react'
import api from '../api'
import chartUrl from '../assets/seller-ranks.jpg'
import { Shell } from '../components/Layout'
import { useAuth } from '../context/AuthContext'

const LADDER = [
  ['bronze', 'Bronze Seller', 0],
  ['silver', 'Silver Seller', 3],
  ['gold', 'Gold Seller', 10],
  ['ruby', 'Ruby Seller', 25],
  ['sapphire', 'Sapphire Seller', 50],
  ['emerald', 'Emerald Seller', 150],
  ['platinum', 'Platinum Seller', 300],
  ['diamond', 'Diamond Seller', 500],
  ['royal_seller', 'Royal Seller', 800],
  ['ambassador', 'ZarSar Ambassador', 1000],
]

function progressFromSales(count) {
  let current = LADDER[0]
  let next = null
  for (const row of LADDER) {
    if (count >= row[2]) current = row
    else {
      next = row
      break
    }
  }
  return {
    label: current[1],
    sales: count,
    next: next ? { label: next[1], remaining: next[2] - count } : null,
  }
}

export default function Rank() {
  const { user } = useAuth()
  const [salesCount, setSalesCount] = useState(null)

  useEffect(() => {
    let live = true
    api.get('/sales/').then(({ data }) => {
      if (live) setSalesCount(Number(data.count) || 0)
    }).catch(() => {})
    return () => { live = false }
  }, [])

  const rank = salesCount == null
    ? (user?.rank?.label ? user.rank : progressFromSales(0))
    : progressFromSales(salesCount)
  const label = rank.label || 'Bronze Seller'
  const sales = Number(rank.sales || 0)
  const next = rank.next

  return (
    <Shell title="Rank" nav>
      <h1 className="page-title">Your Rank</h1>
      <section className="rank-card">
        <span>Current rank</span>
        <strong>{label}</strong>
        <p>
          {next
            ? `${sales} verified sale${sales === 1 ? '' : 's'} · ${next.remaining} more for ${next.label}`
            : `${sales} verified sale${sales === 1 ? '' : 's'}`}
        </p>
      </section>
      <img className="rank-board" src={chartUrl} alt="Seller ranking system. Required sales and bonus for each rank." />
    </Shell>
  )
}
