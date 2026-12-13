export const formatMoney = (amount) =>
  `₹${Number(amount || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`

export const formatDateTime = (iso) => {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export const formatDate = (iso) => {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export const toLocalDateTimeInput = (iso) => {
  if (!iso) return ''
  const d = new Date(iso)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

const CATEGORY_IMAGES = {
  concert: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1200&q=80',
  comedy: 'https://images.unsplash.com/photo-1585699324551-f6c309eedeca?auto=format&fit=crop&w=1200&q=80',
  tech: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
  theatre: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=1200&q=80',
  sports: 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=1200&q=80',
  workshop: 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1200&q=80',
}

const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80'

export const getEventImage = (event) => {
  if (event?.image_url) return event.image_url
  const key = String(event?.category || '').trim().toLowerCase()
  return CATEGORY_IMAGES[key] || DEFAULT_IMAGE
}

export const CATEGORY_STYLES = {
  concert: 'bg-purple-50 text-purple-700 border-purple-200',
  comedy: 'bg-amber-50 text-amber-700 border-amber-200',
  tech: 'bg-sky-50 text-sky-700 border-sky-200',
  theatre: 'bg-rose-50 text-rose-700 border-rose-200',
  sports: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  workshop: 'bg-orange-50 text-orange-700 border-orange-200',
}

export const getCategoryStyle = (category) =>
  CATEGORY_STYLES[String(category || '').trim().toLowerCase()] || 'bg-indigo-50 text-indigo-700 border-indigo-200'
