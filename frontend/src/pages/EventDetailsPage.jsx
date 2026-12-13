import { useEffect, useState } from 'react'
import { bookingsApi, eventsApi } from '../api.js'
import { formatDateTime, formatMoney, getCategoryStyle, getEventImage } from '../utils/format.js'

export default function EventDetailsPage({
  eventId,
  session,
  onBack,
  onRequireLogin,
  onNavigate,
  notify,
}) {
  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tickets, setTickets] = useState(1)
  const [bookingBusy, setBookingBusy] = useState(false)
  const [confirmedBooking, setConfirmedBooking] = useState(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    setConfirmedBooking(null)
    setTickets(1)
    eventsApi
      .getPublic(eventId)
      .then((data) => {
        if (active) setEvent(data)
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [eventId])

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-72 animate-pulse rounded-3xl bg-slate-200" />
        <div className="h-48 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    )
  }

  if (error || !event) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center">
        <h2 className="text-xl font-bold text-slate-900">Unable to load event</h2>
        <p className="mt-2 text-sm text-slate-500">{error || 'This event could not be found.'}</p>
        <button
          type="button"
          onClick={onBack}
          className="mt-6 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Back to Explore Events
        </button>
      </div>
    )
  }

  if (confirmedBooking) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-emerald-200 bg-white p-8 shadow-sm sm:p-10">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-2xl text-emerald-700">
          ✓
        </div>
        <span className="mt-5 inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
          Booking Confirmed
        </span>
        <h1 className="mt-3 text-3xl font-extrabold text-slate-900">You&apos;re going to {confirmedBooking.event_name}!</h1>
        <p className="mt-2 text-sm text-slate-600">
          Your seats have been reserved. Keep your booking reference handy for entry.
        </p>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4">
            <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Booking Reference
            </span>
            <span className="rounded-lg bg-indigo-600 px-3 py-1 font-mono text-sm font-bold text-white">
              {confirmedBooking.reference}
            </span>
          </div>

          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-slate-500">Event</dt>
              <dd className="font-semibold text-slate-900">{confirmedBooking.event_name}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Venue</dt>
              <dd className="font-semibold text-slate-900">{confirmedBooking.venue}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Event Date &amp; Time</dt>
              <dd className="font-semibold text-slate-900">{formatDateTime(confirmedBooking.starts_at)}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Booked On</dt>
              <dd className="font-semibold text-slate-900">{formatDateTime(confirmedBooking.booked_at)}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Tickets</dt>
              <dd className="font-semibold text-slate-900">
                {confirmedBooking.tickets} × {formatMoney(confirmedBooking.unit_price)}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Total Paid</dt>
              <dd className="text-lg font-extrabold text-indigo-700">
                {formatMoney(confirmedBooking.total_price)}
              </dd>
            </div>
          </dl>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate('bookings')}
            className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            View My Bookings
          </button>
          <button
            type="button"
            onClick={() => onNavigate('explore')}
            className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Explore More Events
          </button>
        </div>
      </div>
    )
  }

  const started = new Date(event.starts_at) <= new Date()
  const soldOut = event.seats < 1
  const closed = started || soldOut
  const totalAmount = event.price * tickets

  const handleBook = async (e) => {
    e.preventDefault()
    if (!session) {
      onRequireLogin(event.id)
      return
    }
    if (tickets < 1 || !Number.isInteger(tickets)) {
      notify('Please select at least 1 ticket to continue.', 'error')
      return
    }
    if (tickets > event.seats) {
      notify(`Only ${event.seats} seats are currently available.`, 'error')
      return
    }
    setBookingBusy(true)
    try {
      const result = await bookingsApi.book(event.id, tickets)
      setConfirmedBooking(result)
      setEvent((prev) => ({ ...prev, seats: prev.seats - tickets }))
      notify(`Booking confirmed! Reference: ${result.reference}`)
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setBookingBusy(false)
    }
  }

  return (
    <div className="space-y-8">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-indigo-600"
      >
        ← Back to events
      </button>

      {/* Banner */}
      <div className="relative h-64 overflow-hidden rounded-3xl bg-slate-900 shadow-lg sm:h-96">
        <img
          src={getEventImage(event)}
          alt={event.name}
          className="h-full w-full object-cover opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent" />
        <div className="absolute right-6 bottom-6 left-6 text-white sm:right-10 sm:bottom-8 sm:left-10">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full border px-3 py-1 text-xs font-semibold ${getCategoryStyle(
                event.category
              )}`}
            >
              {event.category}
            </span>
            <span className="rounded-full bg-white/15 px-3 py-1 font-mono text-xs font-medium text-white backdrop-blur-xs">
              {event.code}
            </span>
          </div>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">{event.name}</h1>
          <p className="mt-2 text-sm text-slate-200 sm:text-base">
            {formatDateTime(event.starts_at)} • {event.venue}
          </p>
        </div>
      </div>

      {/* Main Content + Booking Sidebar */}
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <h2 className="text-xl font-bold text-slate-900">About This Event</h2>
            <p className="mt-3 leading-relaxed text-slate-600">
              {event.description ||
                `Join us at ${event.venue} for ${event.name}. Reserve your tickets online for instant confirmation and seamless entry.`}
            </p>
          </section>

          <section className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:grid-cols-2 sm:p-8">
            <div>
              <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                Date &amp; Time
              </span>
              <p className="mt-1 font-semibold text-slate-900">{formatDateTime(event.starts_at)}</p>
            </div>
            <div>
              <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                Venue
              </span>
              <p className="mt-1 font-semibold text-slate-900">{event.venue}</p>
            </div>
            <div>
              <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                Category
              </span>
              <p className="mt-1 font-semibold text-slate-900">{event.category}</p>
            </div>
            <div>
              <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                Availability
              </span>
              <p className="mt-1 font-semibold text-slate-900">
                {soldOut ? 'Sold out' : `${event.seats} seats remaining`}
              </p>
            </div>
          </section>
        </div>

        {/* Booking Card */}
        <aside className="lg:col-span-1">
          <form
            onSubmit={handleBook}
            className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="flex items-baseline justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-medium text-slate-500">Ticket Price</span>
                <p className="text-2xl font-extrabold text-slate-900">{formatMoney(event.price)}</p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  started
                    ? 'bg-slate-100 text-slate-600'
                    : soldOut
                    ? 'bg-rose-50 text-rose-700'
                    : 'bg-emerald-50 text-emerald-700'
                }`}
              >
                {started ? 'Started' : soldOut ? 'Sold Out' : `${event.seats} left`}
              </span>
            </div>

            <div className="mt-5">
              <label htmlFor="ticket-qty" className="block text-xs font-semibold text-slate-600">
                Number of Tickets
              </label>
              <div className="mt-2 flex items-center gap-2">
                <button
                  type="button"
                  disabled={closed || tickets <= 1}
                  onClick={() => setTickets((t) => Math.max(1, t - 1))}
                  aria-label="Decrease ticket quantity"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-lg font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                >
                  −
                </button>
                <input
                  id="ticket-qty"
                  type="number"
                  min={1}
                  max={Math.max(1, event.seats)}
                  disabled={closed}
                  value={tickets}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10)
                    if (Number.isNaN(val)) setTickets(1)
                    else setTickets(Math.max(1, Math.min(event.seats || 1, val)))
                  }}
                  className="h-10 w-full rounded-xl border border-slate-200 text-center text-sm font-bold text-slate-900 disabled:bg-slate-100"
                />
                <button
                  type="button"
                  disabled={closed || tickets >= event.seats}
                  onClick={() => setTickets((t) => Math.min(event.seats, t + 1))}
                  aria-label="Increase ticket quantity"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-lg font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                >
                  +
                </button>
              </div>
            </div>

            <div className="mt-5 space-y-2 rounded-xl bg-slate-50 p-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>
                  {tickets} × {formatMoney(event.price)}
                </span>
                <span>{formatMoney(totalAmount)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-extrabold text-slate-900">
                <span>Total Amount</span>
                <span>{formatMoney(totalAmount)}</span>
              </div>
            </div>

            {closed ? (
              <div className="mt-5 rounded-xl bg-slate-100 p-3 text-center text-xs font-semibold text-slate-600">
                {started
                  ? 'Booking is closed because this event has already started.'
                  : 'All seats for this event have been booked.'}
              </div>
            ) : !session ? (
              <button
                type="submit"
                className="mt-5 w-full rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-indigo-700"
              >
                Log in to Book Tickets
              </button>
            ) : (
              <button
                type="submit"
                disabled={bookingBusy}
                className="mt-5 w-full rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-60"
              >
                {bookingBusy ? 'Reserving Seats…' : `Book ${tickets} ${tickets === 1 ? 'Ticket' : 'Tickets'}`}
              </button>
            )}
          </form>
        </aside>
      </div>
    </div>
  )
}
