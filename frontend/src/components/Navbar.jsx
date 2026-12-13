import { useState } from 'react'

export default function Navbar({ page, session, onNavigate, onLogout }) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'explore', label: 'Explore Events' },
    { id: 'categories', label: 'Categories' },
    ...(session
      ? [
          { id: 'bookings', label: 'My Bookings' },
          { id: 'profile', label: 'My Profile' },
        ]
      : []),
    ...(session?.is_admin ? [{ id: 'admin', label: 'Admin Dashboard' }] : []),
  ]

  const go = (id) => {
    setMobileOpen(false)
    onNavigate(id)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => go('home')}
          className="flex items-center gap-2.5 text-left"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-lg font-extrabold text-white shadow-sm">
            S
          </span>
          <div>
            <span className="text-xl font-extrabold tracking-tight text-slate-900">Stubs</span>
            <span className="hidden text-xs font-medium text-slate-500 sm:block">
              Live Events &amp; Tickets
            </span>
          </div>
        </button>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {navItems.map((item) => {
            const active = page === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => go(item.id)}
                className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                  active
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            )
          })}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {session ? (
            <>
              {session.is_admin && (
                <span className="rounded-full bg-indigo-100 px-2.5 py-1 text-xs font-bold text-indigo-700">
                  Admin
                </span>
              )}
              <button
                type="button"
                onClick={onLogout}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => go('login')}
                className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => go('register')}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
              >
                Register
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
          className="rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 md:hidden"
        >
          {mobileOpen ? '✕' : '☰'}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => go(item.id)}
                className={`rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold ${
                  page === item.id
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </button>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3">
              {session ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false)
                    onLogout()
                  }}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700"
                >
                  Log out
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => go('login')}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700"
                  >
                    Log in
                  </button>
                  <button
                    type="button"
                    onClick={() => go('register')}
                    className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white"
                  >
                    Register
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
