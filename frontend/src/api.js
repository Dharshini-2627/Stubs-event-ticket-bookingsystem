/** Centralized API service layer with friendly error formatting and auth handling. */

let onUnauthorized = null

export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn
}

function friendlyError(status, detail) {
  if (Array.isArray(detail)) {
    return detail
      .map((e) => {
        const field = e.loc?.at(-1)
        if (field === 'tickets') return 'Please select at least 1 valid ticket.'
        if (field === 'email') return 'Please enter a valid email address.'
        if (field === 'password') return 'Password must be at least 8 characters long.'
        return `${field ? `${field}: ` : ''}${e.msg}`
      })
      .join(' ')
  }
  if (typeof detail === 'string' && detail.trim()) return detail
  if (status === 401) return 'Your session has expired. Please log in again.'
  if (status === 403) return 'You do not have permission to perform this action.'
  if (status === 404) return 'The requested item could not be found.'
  if (status >= 500) return 'Something went wrong on our server. Please try again.'
  return 'Unable to complete the request. Please check your input and try again.'
}

export async function api(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('token')
  const res = await fetch(`/api${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  if (res.status === 204) return null

  const data = await res.json().catch(() => ({}))
  if (res.status === 401 && token) {
    localStorage.removeItem('token')
    localStorage.removeItem('admin')
    localStorage.removeItem('user')
    if (onUnauthorized) onUnauthorized()
  }

  if (!res.ok) {
    throw new Error(friendlyError(res.status, data.detail))
  }
  return data
}

const buildQuery = (params = {}) => {
  const clean = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v !== '' && v !== null && v !== undefined) clean.set(k, String(v))
  })
  const qs = clean.toString()
  return qs ? `?${qs}` : ''
}

export const authApi = {
  register: (body) => api('/auth/register', { method: 'POST', body }),
  login: (body) => api('/auth/login', { method: 'POST', body }),
  me: () => api('/auth/me'),
  updateMe: (body) => api('/auth/me', { method: 'PUT', body }),
}

export const eventsApi = {
  listPublic: (filters) => api(`/public/events${buildQuery(filters)}`),
  getPublic: (id) => api(`/public/events/${id}`),
  categories: () => api('/public/categories'),
  search: (filters) => api(`/events/search${buildQuery(filters)}`),
  get: (id) => api(`/events/${id}`),
}

export const bookingsApi = {
  book: (eventId, tickets) => api(`/events/${eventId}/book`, { method: 'POST', body: { tickets } }),
  mine: () => api('/bookings/me'),
  cancel: (bookingId) => api(`/bookings/${bookingId}/cancel`, { method: 'POST' }),
}

export const adminApi = {
  stats: () => api('/admin/stats'),
  events: () => api('/admin/events'),
  bookings: () => api('/admin/bookings'),
  createEvent: (body) => api('/events', { method: 'POST', body }),
  updateEvent: (id, body) => api(`/events/${id}`, { method: 'PUT', body }),
  deleteEvent: (id) => api(`/events/${id}`, { method: 'DELETE' }),
  addSeats: (id, seats) => api(`/events/${id}/add-seats`, { method: 'POST', body: { seats } }),
}
