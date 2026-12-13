import { useEffect, useState } from 'react'
import { eventsApi } from '../api.js'
import EventCard from '../components/EventCard.jsx'

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Discover Live Events',
    desc: 'Browse concerts, comedy, tech summits, sports, and workshops by category, date, venue, or budget.',
  },
  {
    step: '02',
    title: 'Pick Your Seats',
    desc: 'Choose your ticket quantity with live seat availability and transparent total pricing—no hidden fees.',
  },
  {
    step: '03',
    title: 'Instant Confirmation',
    desc: 'Receive a unique booking reference immediately and manage or cancel bookings anytime before start.',
  },
]

const WHY_CHOOSE_US = [
  {
    title: 'Real-Time Seat Inventory',
    desc: 'Atomic database reservations ensure you never get double-booked or oversold.',
  },
  {
    title: 'Locked-In Pricing',
    desc: 'Your ticket price is preserved at the exact moment of booking, even if prices change later.',
  },
  {
    title: 'Flexible Cancellations',
    desc: 'Plans changed? Cancel eligible bookings before the event starts and seats return automatically.',
  },
  {
    title: 'Built for Clarity',
    desc: 'Clean, distraction-free checkout and instant access to your booking history and references.',
  },
]

export default function HomePage({ session, onNavigate, onSearchEvents, onSelectCategory, onSelectEvent }) {
  const [events, setEvents] = useState(null)
  const [categories, setCategories] = useState([])
  const [query, setQuery] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([eventsApi.listPublic(), eventsApi.categories()])
      .then(([evList, catList]) => {
        if (!active) return
        setEvents(evList)
        setCategories(catList)
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
    return () => {
      active = false
    }
  }, [])

  const featured = (events || []).filter((e) => e.featured).slice(0, 3)
  const trending = (events || []).slice().sort((a, b) => a.seats - b.seats).slice(0, 3)
  const upcoming = (events || []).slice(0, 6)

  const handleHeroSearch = (e) => {
    e.preventDefault()
    onSearchEvents(query.trim())
  }

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 px-6 py-16 text-white shadow-xl sm:px-12 sm:py-20">
        <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-amber-400/15 blur-3xl" />

        <div className="relative mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-indigo-200">
            Instant Tickets • Real-Time Seat Availability
          </span>
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
            Discover &amp; Book Unforgettable Live Events
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            From sold-out concerts and stand-up comedy to tech conferences and hands-on workshops — find your next experience and book in seconds.
          </p>

          <form
            onSubmit={handleHeroSearch}
            className="mx-auto mt-8 flex max-w-2xl flex-col gap-3 rounded-2xl bg-white p-2 shadow-2xl sm:flex-row sm:items-center"
          >
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by event name (e.g. Jazz, Comedy, Summit)..."
              aria-label="Search events"
              className="flex-1 rounded-xl border-0 bg-transparent px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-indigo-700"
            >
              Search Events
            </button>
          </form>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('explore')}
              className="rounded-xl bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-white/20"
            >
              Explore All Events →
            </button>
            {!session && (
              <button
                type="button"
                onClick={() => onNavigate('register')}
                className="rounded-xl border border-indigo-400/40 px-5 py-2.5 text-sm font-semibold text-indigo-100 transition hover:bg-indigo-500/20"
              >
                Create Free Account
              </button>
            )}
          </div>
        </div>
      </section>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-800">
          {error}
        </div>
      )}

      {/* Popular Categories */}
      {categories.length > 0 && (
        <section>
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">Popular Categories</h2>
              <p className="mt-1 text-sm text-slate-500">Jump straight into what you love</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('categories')}
              className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View all →
            </button>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {categories.map((cat) => (
              <button
                key={cat.category}
                type="button"
                onClick={() => onSelectCategory(cat.category)}
                className="flex flex-col items-start rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-xs transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
              >
                <span className="text-base font-bold text-slate-900">{cat.category}</span>
                <span className="mt-1 text-xs font-medium text-slate-500">
                  {cat.count} {cat.count === 1 ? 'event' : 'events'}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Featured Events */}
      {featured.length > 0 && (
        <section>
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">Featured Upcoming Events</h2>
              <p className="mt-1 text-sm text-slate-500">Handpicked experiences you won&apos;t want to miss</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('explore')}
              className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Explore all →
            </button>
          </div>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((ev) => (
              <EventCard key={ev.id} event={ev} onSelect={onSelectEvent} />
            ))}
          </div>
        </section>
      )}

      {/* Trending Events */}
      {trending.length > 0 && (
        <section>
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">Trending Now</h2>
              <p className="mt-1 text-sm text-slate-500">Filling up fast — grab your seats before they&apos;re gone</p>
            </div>
          </div>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {trending.map((ev) => (
              <EventCard key={ev.id} event={ev} onSelect={onSelectEvent} />
            ))}
          </div>
        </section>
      )}

      {/* Upcoming Events */}
      <section>
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">Upcoming Events</h2>
            <p className="mt-1 text-sm text-slate-500">Happening soon across venues</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('explore')}
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            See full schedule →
          </button>
        </div>
        {!events ? (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-80 animate-pulse rounded-2xl bg-slate-200" />
            ))}
          </div>
        ) : upcoming.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-base font-semibold text-slate-800">No upcoming events scheduled yet.</p>
            <p className="mt-1 text-sm text-slate-500">Check back soon for new concerts, shows, and workshops.</p>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((ev) => (
              <EventCard key={ev.id} event={ev} onSelect={onSelectEvent} />
            ))}
          </div>
        )}
      </section>

      {/* How It Works */}
      <section className="rounded-3xl border border-slate-200 bg-white p-8 sm:p-12">
        <div className="text-center">
          <h2 className="text-2xl font-extrabold text-slate-900">How It Works</h2>
          <p className="mt-2 text-sm text-slate-500">From discovery to your seat in three simple steps</p>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {HOW_IT_WORKS.map((item) => (
            <div key={item.step} className="rounded-2xl bg-slate-50 p-6">
              <span className="inline-block rounded-lg bg-indigo-600 px-3 py-1 text-xs font-extrabold text-white">
                Step {item.step}
              </span>
              <h3 className="mt-4 text-lg font-bold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Why Choose Us */}
      <section>
        <div className="text-center">
          <h2 className="text-2xl font-extrabold text-slate-900">Why Choose Stubs</h2>
          <p className="mt-2 text-sm text-slate-500">Reliable ticketing built for event-goers and organizers</p>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_CHOOSE_US.map((item) => (
            <div key={item.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Guest CTA */}
      {!session && (
        <section className="rounded-3xl bg-indigo-600 px-6 py-12 text-center text-white sm:px-12">
          <h2 className="text-2xl font-extrabold sm:text-3xl">Ready to book your next experience?</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-indigo-100 sm:text-base">
            Create a free account in seconds to reserve tickets, track your bookings, and manage cancellations.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('register')}
              className="rounded-xl bg-white px-6 py-3 text-sm font-bold text-indigo-700 shadow-sm hover:bg-indigo-50"
            >
              Get Started Free
            </button>
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="rounded-xl border border-white/30 px-6 py-3 text-sm font-bold text-white hover:bg-white/10"
            >
              Log In
            </button>
          </div>
        </section>
      )}
    </div>
  )
}
