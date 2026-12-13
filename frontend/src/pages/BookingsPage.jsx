import { useCallback, useEffect, useState } from 'react'
import { bookingsApi } from '../api.js'
import ConfirmModal from '../components/ConfirmModal.jsx'
import { formatDateTime, formatMoney } from '../utils/format.js'

export default function BookingsPage({ onSelectEvent, onNavigate, notify }) {
  const [bookings, setBookings] = useState(null)
  const [tab, setTab] = useState('all')
  const [error, setError] = useState('')
  const [cancelTarget, setCancelTarget] = useState(null)
  const [cancelBusy, setCancelBusy] = useState(false)
  const [selectedDetail, setSelectedDetail] = useState(null)

  const loadBookings = useCallback(async () => {
    setError('')
    try {
      const data = await bookingsApi.mine()
      setBookings(data)
    } catch (err) {
      setError(err.message)
    }
  }, [])

  useEffect(() => {
    loadBookings()
  }, [loadBookings])

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return
    setCancelBusy(true)
    try {
      await bookingsApi.cancel(cancelTarget.id)
      notify('Booking cancelled and seats restored.')
      setCancelTarget(null)
      await loadBookings()
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setCancelBusy(false)
    }
  }

  const confirmedCount = (bookings || []).filter((b) => b.status === 'confirmed').length
  const cancelledCount = (bookings || []).filter((b) => b.status === 'cancelled').length
  const filtered = (bookings || []).filter((b) => (tab === 'all' ? true : b.status === tab))

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">My Bookings</h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Track your ticket references, event schedules, and cancellations.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('explore')}
          className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Book Another Event
        </button>
      </div>

      {/* Tabs */}
      {bookings && bookings.length > 0 && (
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {[
            { id: 'all', label: `All (${bookings.length})` },
            { id: 'confirmed', label: `Confirmed (${confirmedCount})` },
            { id: 'cancelled', label: `Cancelled (${cancelledCount})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                tab === t.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-slate-600 hover:bg-slate-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-800">
          {error}
        </div>
      )}

      {!bookings ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-36 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <h2 className="text-xl font-bold text-slate-900">You haven&apos;t booked any events yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            Explore upcoming concerts, comedy shows, conferences, and workshops to book your first ticket!
          </p>
          <button
            type="button"
            onClick={() => onNavigate('explore')}
            className="mt-6 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Explore Upcoming Events
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No {tab} bookings found.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((b) => {
            const isConfirmed = b.status === 'confirmed'
            const ref = b.reference || `STB-${String(b.id).padStart(5, '0')}`
            return (
              <article
                key={b.id}
                className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-bold text-slate-700">
                      {ref}
                    </span>
                    <span
                      className={`rounded-full px-3 py-0.5 text-xs font-bold capitalize ${
                        isConfirmed
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {b.status}
                    </span>
                    {b.category && (
                      <span className="text-xs font-medium text-slate-400">{b.category}</span>
                    )}
                  </div>

                  <h2 className="text-xl font-extrabold text-slate-900">{b.event_name}</h2>
                  <p className="text-sm text-slate-600">
                    {b.venue} • {formatDateTime(b.starts_at)}
                  </p>
                  <p className="text-xs text-slate-400">Booked on {formatDateTime(b.booked_at)}</p>
                </div>

                <div className="flex flex-col items-start gap-3 border-t border-slate-100 pt-4 sm:items-end sm:border-t-0 sm:pt-0">
                  <div className="sm:text-right">
                    <p className="text-xs font-medium text-slate-500">
                      {b.tickets} {b.tickets === 1 ? 'ticket' : 'tickets'}
                    </p>
                    <p className="text-xl font-extrabold text-slate-900">
                      {formatMoney(b.total_price)}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedDetail(b)}
                      className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Booking Details
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectEvent(b.event_id)}
                      className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      View Event
                    </button>
                    {b.cancellable && (
                      <button
                        type="button"
                        onClick={() => setCancelTarget(b)}
                        className="rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                      >
                        Cancel Booking
                      </button>
                    )}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {/* Booking Details Modal */}
      {selectedDetail && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <span className="font-mono text-xs font-bold text-indigo-600">
                  {selectedDetail.reference || `STB-${String(selectedDetail.id).padStart(5, '0')}`}
                </span>
                <h3 className="mt-1 text-xl font-extrabold text-slate-900">
                  {selectedDetail.event_name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDetail(null)}
                aria-label="Close booking details"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <dl className="mt-5 space-y-3 border-t border-slate-100 pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Status</dt>
                <dd className="font-semibold capitalize text-slate-900">{selectedDetail.status}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Venue</dt>
                <dd className="text-right font-semibold text-slate-900">{selectedDetail.venue}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Event Date</dt>
                <dd className="font-semibold text-slate-900">
                  {formatDateTime(selectedDetail.starts_at)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Tickets</dt>
                <dd className="font-semibold text-slate-900">{selectedDetail.tickets}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Total Price</dt>
                <dd className="font-extrabold text-indigo-700">
                  {formatMoney(selectedDetail.total_price)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Booked On</dt>
                <dd className="font-semibold text-slate-900">
                  {formatDateTime(selectedDetail.booked_at)}
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedDetail(null)}
                className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!cancelTarget}
        title="Cancel this booking?"
        message={
          cancelTarget
            ? `Are you sure you want to cancel your ${cancelTarget.tickets} ${
                cancelTarget.tickets === 1 ? 'ticket' : 'tickets'
              } for "${cancelTarget.event_name}"? Your seats will be released immediately.`
            : ''
        }
        confirmLabel="Yes, Cancel Booking"
        danger
        busy={cancelBusy}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  )
}
