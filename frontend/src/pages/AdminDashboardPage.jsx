import { useCallback, useEffect, useState } from 'react'
import { adminApi } from '../api.js'
import ConfirmModal from '../components/ConfirmModal.jsx'
import { formatDateTime, formatMoney, toLocalDateTimeInput } from '../utils/format.js'

const EMPTY_FORM = {
  code: '',
  name: '',
  venue: '',
  category: 'Concert',
  starts_at: '',
  price: '',
  seats: '',
  description: '',
  image_url: '',
  featured: false,
}

function EventModal({ event, busy, onSave, onClose }) {
  const [form, setForm] = useState(() =>
    event?.id
      ? {
          code: event.code || '',
          name: event.name || '',
          venue: event.venue || '',
          category: event.category || '',
          starts_at: toLocalDateTimeInput(event.starts_at),
          price: String(event.price ?? ''),
          seats: String(event.seats ?? ''),
          description: event.description || '',
          image_url: event.image_url || '',
          featured: Boolean(event.featured),
        }
      : EMPTY_FORM
  )

  const set = (k, v) => setForm((prev) => ({ ...prev, [k]: v }))

  const submit = (e) => {
    e.preventDefault()
    onSave({
      code: form.code.trim(),
      name: form.name.trim(),
      venue: form.venue.trim(),
      category: form.category.trim(),
      starts_at: new Date(form.starts_at).toISOString(),
      price: Number(form.price),
      seats: parseInt(form.seats, 10),
      description: form.description.trim(),
      image_url: form.image_url.trim(),
      featured: Boolean(form.featured),
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <form
        onSubmit={submit}
        className="my-8 w-full max-w-2xl rounded-3xl bg-white p-6 shadow-xl sm:p-8"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <h2 className="text-xl font-extrabold text-slate-900">
            {event?.id ? 'Edit Event' : 'Create New Event'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            ✕
          </button>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Event Code *</label>
            <input
              type="text"
              required
              value={form.code}
              onChange={(e) => set('code', e.target.value)}
              placeholder="e.g. JAZZ-2026"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Category *</label>
            <input
              type="text"
              required
              value={form.category}
              onChange={(e) => set('category', e.target.value)}
              placeholder="Concert, Comedy, Tech..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-600">Event Name *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
              placeholder="e.g. Midnight Jazz Quartet Live"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-600">Venue *</label>
            <input
              type="text"
              required
              value={form.venue}
              onChange={(e) => set('venue', e.target.value)}
              placeholder="e.g. Blue Note Lounge, Bengaluru"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Date &amp; Time *
            </label>
            <input
              type="datetime-local"
              required
              value={form.starts_at}
              onChange={(e) => set('starts_at', e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Price (₹) *</label>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={form.price}
                onChange={(e) => set('price', e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Seats *</label>
              <input
                type="number"
                min="0"
                step="1"
                required
                value={form.seats}
                onChange={(e) => set('seats', e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Banner Image URL (optional)
            </label>
            <input
              type="url"
              value={form.image_url}
              onChange={(e) => set('image_url', e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Description (optional)
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
              placeholder="Describe what attendees can expect..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700 sm:col-span-2">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => set('featured', e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600"
            />
            Feature this event on the homepage
          </label>
        </div>

        <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {busy ? 'Saving…' : event?.id ? 'Save Changes' : 'Create Event'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default function AdminDashboardPage({ onSelectEvent, notify }) {
  const [stats, setStats] = useState(null)
  const [events, setEvents] = useState(null)
  const [bookings, setBookings] = useState(null)
  const [tab, setTab] = useState('events')
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null)
  const [saveBusy, setSaveBusy] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteBusy, setDeleteBusy] = useState(false)
  const [seatTarget, setSeatTarget] = useState(null)
  const [seatCount, setSeatCount] = useState('25')
  const [seatBusy, setSeatBusy] = useState(false)

  const loadAll = useCallback(async () => {
    setError('')
    try {
      const [s, ev, bk] = await Promise.all([
        adminApi.stats(),
        adminApi.events(),
        adminApi.bookings(),
      ])
      setStats(s)
      setEvents(ev)
      setBookings(bk)
    } catch (err) {
      setError(err.message)
    }
  }, [])

  useEffect(() => {
    loadAll()
  }, [loadAll])

  const handleSaveEvent = async (body) => {
    setSaveBusy(true)
    try {
      if (editing?.id) {
        await adminApi.updateEvent(editing.id, body)
        notify('Event updated successfully.')
      } else {
        await adminApi.createEvent(body)
        notify('Event created successfully.')
      }
      setEditing(null)
      await loadAll()
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setSaveBusy(false)
    }
  }

  const handleDeleteEvent = async () => {
    if (!deleteTarget) return
    setDeleteBusy(true)
    try {
      await adminApi.deleteEvent(deleteTarget.id)
      notify(`Deleted "${deleteTarget.name}".`)
      setDeleteTarget(null)
      await loadAll()
    } catch (err) {
      notify(err.message, 'error')
      setDeleteTarget(null)
    } finally {
      setDeleteBusy(false)
    }
  }

  const handleAddSeats = async (e) => {
    e.preventDefault()
    if (!seatTarget) return
    const n = parseInt(seatCount, 10)
    if (!n || n < 1) {
      notify('Please enter at least 1 seat to add.', 'error')
      return
    }
    setSeatBusy(true)
    try {
      await adminApi.addSeats(seatTarget.id, n)
      notify(`Added ${n} seats to "${seatTarget.name}".`)
      setSeatTarget(null)
      await loadAll()
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setSeatBusy(false)
    }
  }

  const statCards = stats
    ? [
        { label: 'Total Events', value: stats.total_events },
        { label: 'Upcoming Events', value: stats.upcoming_events },
        { label: 'Total Bookings', value: stats.total_bookings },
        { label: 'Tickets Sold', value: stats.tickets_sold },
        { label: 'Available Seats', value: stats.available_seats },
        { label: 'Confirmed Revenue', value: formatMoney(stats.total_revenue) },
      ]
    : []

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
            Admin Console
          </span>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
            Event &amp; Booking Management
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setEditing({})}
          className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-indigo-700"
        >
          + Create Event
        </button>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-800">
          {error}
        </div>
      )}

      {/* Stats Grid */}
      {stats ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {statCards.map((c) => (
            <div key={c.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <p className="text-xs font-semibold text-slate-500">{c.label}</p>
              <p className="mt-2 text-2xl font-extrabold text-slate-900">{c.value}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-24 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setTab('events')}
          className={`rounded-xl px-4 py-2 text-sm font-semibold ${
            tab === 'events' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'
          }`}
        >
          Events ({events?.length ?? 0})
        </button>
        <button
          type="button"
          onClick={() => setTab('bookings')}
          className={`rounded-xl px-4 py-2 text-sm font-semibold ${
            tab === 'bookings' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'
          }`}
        >
          All Bookings ({bookings?.length ?? 0})
        </button>
      </div>

      {tab === 'events' ? (
        !events ? (
          <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />
        ) : events.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="font-bold text-slate-900">No events created yet</p>
            <button
              type="button"
              onClick={() => setEditing({})}
              className="mt-4 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white"
            >
              Create First Event
            </button>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold tracking-wider text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-3.5">Event</th>
                    <th className="px-5 py-3.5">Schedule &amp; Venue</th>
                    <th className="px-5 py-3.5">Price</th>
                    <th className="px-5 py-3.5">Seats Left</th>
                    <th className="px-5 py-3.5">Sold</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {events.map((ev) => {
                    const past = new Date(ev.starts_at) <= new Date()
                    return (
                      <tr key={ev.id} className="hover:bg-slate-50/60">
                        <td className="px-5 py-4">
                          <p className="font-bold text-slate-900">{ev.name}</p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            <span className="font-mono">{ev.code}</span> • {ev.category}
                            {ev.featured ? ' • Featured' : ''}
                          </p>
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-medium text-slate-800">{formatDateTime(ev.starts_at)}</p>
                          <p className="text-xs text-slate-500">{ev.venue}</p>
                          {past && (
                            <span className="mt-1 inline-block rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-500">
                              Past
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-4 font-bold text-slate-900">
                          {formatMoney(ev.price)}
                        </td>
                        <td className="px-5 py-4 font-semibold text-slate-700">{ev.seats}</td>
                        <td className="px-5 py-4 font-semibold text-emerald-700">
                          {ev.tickets_sold ?? 0}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => onSelectEvent(ev.id)}
                              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                            >
                              View
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSeatTarget(ev)
                                setSeatCount('25')
                              }}
                              className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                            >
                              + Seats
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditing(ev)}
                              className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(ev)}
                              className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : !bookings ? (
        <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          No bookings have been placed yet.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold tracking-wider text-slate-500 uppercase">
                <tr>
                  <th className="px-5 py-3.5">Reference</th>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Event</th>
                  <th className="px-5 py-3.5">Tickets</th>
                  <th className="px-5 py-3.5">Total</th>
                  <th className="px-5 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-4 font-mono text-xs font-bold text-slate-700">
                      {b.reference || `STB-${String(b.id).padStart(5, '0')}`}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900">{b.user_name || 'User'}</p>
                      <p className="text-xs text-slate-500">{b.user_email}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900">{b.event_name}</p>
                      <p className="text-xs text-slate-500">{formatDateTime(b.starts_at)}</p>
                    </td>
                    <td className="px-5 py-4 font-semibold text-slate-800">{b.tickets}</td>
                    <td className="px-5 py-4 font-bold text-slate-900">
                      {formatMoney(b.total_price)}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-bold capitalize ${
                          b.status === 'confirmed'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {editing && (
        <EventModal
          event={editing}
          busy={saveBusy}
          onSave={handleSaveEvent}
          onClose={() => setEditing(null)}
        />
      )}

      {/* Add Seats Modal */}
      {seatTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleAddSeats}
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl"
          >
            <h3 className="text-lg font-bold text-slate-900">Add Seats</h3>
            <p className="mt-1 text-sm text-slate-500">
              Increase available seats for <strong>{seatTarget.name}</strong> (currently{' '}
              {seatTarget.seats}).
            </p>
            <input
              type="number"
              min="1"
              step="1"
              required
              value={seatCount}
              onChange={(e) => setSeatCount(e.target.value)}
              aria-label="Number of seats to add"
              className="mt-4 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                disabled={seatBusy}
                onClick={() => setSeatTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={seatBusy}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                {seatBusy ? 'Adding…' : 'Add Seats'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete event?"
        message={
          deleteTarget
            ? `Delete "${deleteTarget.name}" (${deleteTarget.code})? Events with existing bookings cannot be deleted.`
            : ''
        }
        confirmLabel="Delete Event"
        danger
        busy={deleteBusy}
        onConfirm={handleDeleteEvent}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
