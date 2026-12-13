import { useEffect, useState } from 'react'
import { authApi, bookingsApi } from '../api.js'
import { formatDate, formatDateTime, formatMoney } from '../utils/format.js'

export default function ProfilePage({ onLogout, onNavigate, onSelectEvent, notify }) {
  const [profile, setProfile] = useState(null)
  const [bookings, setBookings] = useState([])
  const [nameInput, setNameInput] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([authApi.me(), bookingsApi.mine()])
      .then(([me, myBookings]) => {
        if (!active) return
        setProfile(me)
        setNameInput(me.name || '')
        setBookings(myBookings)
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
    return () => {
      active = false
    }
  }, [])

  const handleSaveName = async (e) => {
    e.preventDefault()
    if (!nameInput.trim()) {
      notify('Display name cannot be empty.', 'error')
      return
    }
    setSaving(true)
    try {
      const updated = await authApi.updateMe({ name: nameInput.trim() })
      setProfile(updated)
      notify('Profile updated.')
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm font-medium text-rose-800">
        {error}
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="space-y-6">
        <div className="h-44 animate-pulse rounded-2xl bg-slate-200" />
        <div className="h-56 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    )
  }

  const confirmedBookings = bookings.filter((b) => b.status === 'confirmed')
  const totalSpent = confirmedBookings.reduce((sum, b) => sum + Number(b.total_price || 0), 0)

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">My Profile</h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Manage your account details and review your booking activity.
          </p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-100"
        >
          Log out
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Account Card */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-1">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-xl font-extrabold text-white">
              {(profile.name || profile.email)[0].toUpperCase()}
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">{profile.name}</h2>
              <p className="text-sm text-slate-500">{profile.email}</p>
              <span className="mt-1 inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                {profile.is_admin ? 'Administrator' : 'Member'}
              </span>
            </div>
          </div>

          <form onSubmit={handleSaveName} className="mt-6 space-y-3 border-t border-slate-100 pt-5">
            <label htmlFor="profile-name" className="block text-xs font-semibold text-slate-600">
              Display Name
            </label>
            <input
              id="profile-name"
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              maxLength={100}
              required
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
            />
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save Name'}
            </button>
          </form>

          <dl className="mt-6 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
            <div className="flex justify-between">
              <dt>Member Since</dt>
              <dd className="font-semibold text-slate-700">
                {profile.created_at ? formatDate(profile.created_at) : 'Active Account'}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>Account ID</dt>
              <dd className="font-mono font-semibold text-slate-700">#{profile.id}</dd>
            </div>
          </dl>
        </section>

        {/* Summary + Recent Booking History */}
        <section className="space-y-6 lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-semibold text-slate-500">Total Bookings</p>
              <p className="mt-2 text-2xl font-extrabold text-slate-900">{bookings.length}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-semibold text-slate-500">Confirmed</p>
              <p className="mt-2 text-2xl font-extrabold text-emerald-700">
                {confirmedBookings.length}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-semibold text-slate-500">Total Spent</p>
              <p className="mt-2 text-2xl font-extrabold text-indigo-700">
                {formatMoney(totalSpent)}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Recent Booking History</h3>
              <button
                type="button"
                onClick={() => onNavigate('bookings')}
                className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Manage all →
              </button>
            </div>

            {bookings.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">
                You haven&apos;t made any bookings yet.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-slate-100">
                {bookings.slice(0, 5).map((b) => (
                  <div
                    key={b.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                  >
                    <div>
                      <button
                        type="button"
                        onClick={() => onSelectEvent(b.event_id)}
                        className="text-left font-semibold text-slate-900 hover:text-indigo-600"
                      >
                        {b.event_name}
                      </button>
                      <p className="text-xs text-slate-500">
                        {b.reference || `STB-${String(b.id).padStart(5, '0')}`} • {b.tickets}{' '}
                        {b.tickets === 1 ? 'ticket' : 'tickets'} • {formatDateTime(b.starts_at)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-slate-900">{formatMoney(b.total_price)}</p>
                      <span
                        className={`text-xs font-semibold capitalize ${
                          b.status === 'confirmed' ? 'text-emerald-700' : 'text-slate-400'
                        }`}
                      >
                        {b.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
