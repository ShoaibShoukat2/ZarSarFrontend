import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

export default function Join() {
  const { code } = useParams()
  const navigate = useNavigate()
  useEffect(() => {
    if (code) localStorage.setItem('zarsar_ref', code.toUpperCase())
    navigate('/shop', { replace: true })
  }, [code, navigate])
  return null
}
