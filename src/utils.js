export function pkr(value, digits = 2) {
  const amount = Number(value || 0)
  return `PKR ${amount.toLocaleString('en-PK', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}`
}

export function errorText(error) {
  const data = error?.response?.data
  if (!data) return 'We could not reach ZarSar. Check that the server is running.'
  if (typeof data === 'string') {
    if (data.trim().startsWith('<')) return 'Something went wrong on the server. Please try again.'
    return data
  }
  if (typeof data.detail === 'string') return data.detail
  if (Array.isArray(data.detail) && data.detail.length) return String(data.detail[0])
  for (const value of Object.values(data)) {
    if (Array.isArray(value) && value.length) return String(value[0])
    if (typeof value === 'string') return value
  }
  return 'Please check the form and try again.'
}

export function homeFor(user) {
  if (!user) return '/login'
  if (user.is_staff) return '/admin'
  if (user.account_status === 'approved') return '/dashboard'
  if (user.account_status === 'under_review' || user.account_status === 'rejected') return '/review'
  return '/payment'
}

export function statusLabel(value) {
  return String(value || '').replace(/_/g, ' ')
}

export function formatDate(iso) {
  if (!iso) return ''
  const date = new Date(iso)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function referralLink(code) {
  return `${window.location.origin}/join/${code}`
}

export function readTier() {
  try {
    const value = JSON.parse(localStorage.getItem('zarsar_tier') || 'null')
    if (value?.slug) return value
  } catch {
    /* ignore broken storage */
  }
  return null
}

export function saveTier(product) {
  localStorage.setItem('zarsar_tier', JSON.stringify({
    slug: product.slug,
    name: product.name,
    price: product.price,
    volume_ml: product.volume_ml,
  }))
}

export function initials(name) {
  const parts = (name || 'Z').trim().split(/\s+/).slice(0, 2)
  return parts.map((part) => part[0] || '').join('').toUpperCase() || 'Z'
}

export function waLink(company) {
  const number = company?.whatsapp
  if (!number) return ''
  return `https://wa.me/${number}`
}

export function parcelNote(note) {
  if (!note) return ''
  if (/house settings|no open tracking api/i.test(note)) {
    return 'Your tracking ID is saved. Status updates appear here when the courier posts them.'
  }
  return note
}

export function greeting(name) {
  const hour = new Date().getHours()
  const part = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  return `${part}, ${name}`
}
