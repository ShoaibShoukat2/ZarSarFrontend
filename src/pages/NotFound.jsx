import { Link } from 'react-router-dom'
import { Shell } from '../components/Layout'

export default function NotFound() {
  return (
    <Shell title="Not found">
      <div className="narrow center">
        <h1 className="page-title">This page left the atelier</h1>
        <Link className="dark-btn" to="/shop">Return to the bottles</Link>
      </div>
    </Shell>
  )
}
