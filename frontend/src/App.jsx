import { useCallback, useEffect, useState } from 'react'
import { api } from './api.js'

const money = n => `₹${n.toLocaleString('en-IN')}`
const when = iso => new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
const values = e => Object.fromEntries(new FormData(e.target))

/** Ticket-stub card: details on the left, a perforated tear-off with actions on the right. */
function Stub({ title, info, children }) {
  return (
    <article className="flex flex-col rounded-lg bg-amber-50 sm:flex-row">
      <div className="flex-1 p-5"><h2 className="text-2xl font-black">{title}</h2>{info.map((line, i) => <p key={i}>{line}</p>)}</div>
      <div className="flex flex-col justify-center gap-2 border-t-4 border-dashed border-teal-950 p-5 sm:w-56 sm:border-t-0 sm:border-l-4">{children}</div>
    </article>
  )
}

function Auth({ onLogin, run }) {
  const [signup, setSignup] = useState(false)
  const submit = e => {
    e.preventDefault()
    const body = values(e)
    run(async () => {
      if (signup) await api('/auth/register', { method: 'POST', body })
      onLogin(await api('/auth/login', { method: 'POST', body }))
    })
  }
  return (
    <form onSubmit={submit} className="mx-auto mt-10 grid max-w-sm gap-3 rounded-lg bg-amber-50 p-6">
      <h2 className="text-2xl font-black">{signup ? 'Create account' : 'Log in'}</h2>
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Password (8+ characters)" minLength="8" required />
      <button>{signup ? 'Create account' : 'Log in'}</button>
      <button type="button" className="bg-transparent! underline" onClick={() => setSignup(!signup)}>
        {signup ? 'I already have an account' : 'I need an account'}
      </button>
    </form>
  )
}

const FIELDS = [['code', 'Event code'], ['name', 'Name'], ['venue', 'Venue'], ['category', 'Category'],
  ['starts_at', 'Date and time', 'datetime-local'], ['price', 'Ticket price', 'number'], ['seats', 'Seats available', 'number']]

/** datetime-local inputs need local time without a zone. */
const localInput = iso => new Date(new Date(iso) - new Date(iso).getTimezoneOffset() * 60000).toISOString().slice(0, 16)

function EventForm({ event, onSave, onClose }) {
  const submit = e => {
    e.preventDefault()
    const v = values(e)
    onSave({ ...v, starts_at: new Date(v.starts_at).toISOString(), price: Number(v.price), seats: Number(v.seats) })
  }
  return (
    <form onSubmit={submit} className="grid gap-3 rounded-lg bg-amber-50 p-5 sm:grid-cols-2">
      {FIELDS.map(([key, label, type = 'text']) => (
        <label key={key}>{label}
          <input name={key} type={type} required min="0" step={key === 'price' ? '0.01' : undefined}
            defaultValue={key === 'starts_at' && event.starts_at ? localInput(event.starts_at) : event[key]} />
        </label>
      ))}
      <button>{event.id ? 'Save changes' : 'Add event'}</button>
      <button type="button" onClick={onClose}>Close</button>
    </form>
  )
}

function Events({ isAdmin, run }) {
  const [events, setEvents] = useState(null)
  const [filters, setFilters] = useState({})
  const [editing, setEditing] = useState(null)
  const load = useCallback(async () => {
    setEvents(await api(`/events/search?${new URLSearchParams(filters)}`))
  }, [filters])
  useEffect(() => { run(load, '', true) }, [load])
  const act = (path, options, message) => run(async () => { await api(path, options); setEditing(null); await load() }, message)

  return (
    <div className="grid gap-4">
      <form className="grid gap-2 sm:grid-cols-4" onSubmit={e => { e.preventDefault(); setFilters(values(e)) }}>
        {['name', 'venue', 'category'].map(k => <input key={k} name={k} placeholder={`Search ${k}`} aria-label={k} />)}
        <input name="min_price" type="number" min="0" placeholder="Min price" aria-label="Minimum price" />
        <input name="max_price" type="number" min="0" placeholder="Max price" aria-label="Maximum price" />
        <input name="date_from" type="date" aria-label="From date" />
        <input name="date_to" type="date" aria-label="To date" />
        <button>Search</button>
      </form>
      {isAdmin && !editing && <button onClick={() => setEditing({})}>New event</button>}
      {editing && <EventForm key={editing.id ?? 'new'} event={editing} onClose={() => setEditing(null)}
        onSave={body => act(editing.id ? `/events/${editing.id}` : '/events', { method: editing.id ? 'PUT' : 'POST', body }, 'Event saved')} />}
      {!events && <p className="text-amber-50">Loading events…</p>}
      {events?.length === 0 && <p className="text-amber-50">No upcoming events match. Clear the filters and search again.</p>}
      {events?.map(ev => {
        const closed = ev.seats < 1 ? 'Sold out' : new Date(ev.starts_at) <= new Date() ? 'Started' : null
        return (
          <Stub key={ev.id} title={ev.name}
            info={[`${ev.category} at ${ev.venue}`, when(ev.starts_at), `${money(ev.price)}, ${ev.seats} seats left (${ev.code})`]}>
            <form className="flex gap-2" onSubmit={e => {
              e.preventDefault()
              act(`/events/${ev.id}/book`, { method: 'POST', body: { tickets: Number(values(e).tickets) } }, 'Tickets booked')
            }}>
              <input name="tickets" type="number" min="1" max={ev.seats} defaultValue="1" aria-label="Tickets" disabled={!!closed} />
              <button disabled={!!closed}>{closed ?? 'Book'}</button>
            </form>
            {isAdmin && <>
              <form className="flex gap-2" onSubmit={e => {
                e.preventDefault()
                act(`/events/${ev.id}/add-seats`, { method: 'POST', body: { seats: Number(values(e).seats) } }, 'Seats added')
              }}>
                <input name="seats" type="number" min="1" required placeholder="Seats" aria-label="Seats to add" />
                <button>Add</button>
              </form>
              <div className="flex gap-2">
                <button onClick={() => setEditing(ev)}>Edit</button>
                <button onClick={() => confirm(`Delete ${ev.name}?`) && act(`/events/${ev.id}`, { method: 'DELETE' }, 'Event deleted')}>Delete</button>
              </div>
            </>}
          </Stub>
        )
      })}
    </div>
  )
}

function Bookings({ run }) {
  const [list, setList] = useState(null)
  const load = async () => setList(await api('/bookings/me'))
  useEffect(() => { run(load, '', true) }, [])
  if (!list) return <p className="text-amber-50">Loading bookings…</p>
  if (!list.length) return <p className="text-amber-50">No bookings yet. Pick an event to book your first ticket.</p>
  return (
    <div className="grid gap-4">
      {list.map(b => (
        <Stub key={b.id} title={b.event_name}
          info={[`${b.venue}, ${when(b.starts_at)}`, `${b.tickets} tickets, ${money(b.total_price)}`, `Booked ${when(b.booked_at)}`]}>
          <strong className="capitalize">{b.status}</strong>
          {b.cancellable && <button onClick={() => run(async () => {
            await api(`/bookings/${b.id}/cancel`, { method: 'POST' })
            await load()
          }, 'Booking cancelled')}>Cancel</button>}
        </Stub>
      ))}
    </div>
  )
}

export default function App() {
  const [session, setSession] = useState(() => localStorage.getItem('token') && { is_admin: localStorage.getItem('admin') === 'true' })
  const [page, setPage] = useState('events')
  const [notice, setNotice] = useState('')

  /** Runs an API action and shows its success or error message. */
  const run = async (action, success = '', quiet = false) => {
    if (!quiet) setNotice('')
    try { await action(); if (success) setNotice(success) } catch (e) { setNotice(e.message) }
  }
  const login = data => {
    localStorage.setItem('token', data.token)
    localStorage.setItem('admin', data.is_admin)
    setSession(data)
  }

  return (
    <main className="mx-auto min-h-screen max-w-3xl p-4">
      <header className="flex flex-wrap items-center gap-2 py-4">
        <h1 className="mr-auto text-5xl font-black text-amber-400">Stubs</h1>
        {session && <>
          <button onClick={() => setPage('events')}>Events</button>
          <button onClick={() => setPage('bookings')}>My bookings</button>
          <button onClick={() => { localStorage.clear(); setSession(null); setPage('events') }}>Log out</button>
        </>}
      </header>
      {notice && <p role="status" className="mb-4 rounded bg-white p-3">{notice}</p>}
      {!session ? <Auth onLogin={login} run={run} />
        : page === 'events' ? <Events isAdmin={session.is_admin} run={run} /> : <Bookings run={run} />}
    </main>
  )
}
