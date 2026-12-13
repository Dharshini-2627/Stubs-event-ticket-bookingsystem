export default function Footer({ session, onNavigate }) {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-sm font-extrabold text-white">
              S
            </span>
            <span className="text-lg font-extrabold text-slate-900">Stubs</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-500">
            Discover concerts, comedy shows, tech conferences, workshops, and live experiences near you with instant seat confirmation.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-bold tracking-wider text-slate-900 uppercase">Discover</h4>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li>
              <button type="button" onClick={() => onNavigate('home')} className="hover:text-indigo-600">
                Home
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('explore')} className="hover:text-indigo-600">
                Explore Events
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('categories')} className="hover:text-indigo-600">
                Categories
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold tracking-wider text-slate-900 uppercase">Account</h4>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            {session ? (
              <>
                <li>
                  <button type="button" onClick={() => onNavigate('bookings')} className="hover:text-indigo-600">
                    My Bookings
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('profile')} className="hover:text-indigo-600">
                    My Profile
                  </button>
                </li>
                {session.is_admin && (
                  <li>
                    <button type="button" onClick={() => onNavigate('admin')} className="hover:text-indigo-600">
                      Admin Dashboard
                    </button>
                  </li>
                )}
              </>
            ) : (
              <>
                <li>
                  <button type="button" onClick={() => onNavigate('login')} className="hover:text-indigo-600">
                    Log in
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('register')} className="hover:text-indigo-600">
                    Create account
                  </button>
                </li>
              </>
            )}
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold tracking-wider text-slate-900 uppercase">Guarantees</h4>
          <ul className="mt-3 space-y-2 text-sm text-slate-500">
            <li>Atomic seat reservation</li>
            <li>Locked ticket pricing at booking</li>
            <li>Instant booking references</li>
            <li>Self-serve cancellations before start</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-100 py-5 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} Stubs Event Ticket Booking System. All rights reserved.
      </div>
    </footer>
  )
}
