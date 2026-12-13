import { useCallback, useEffect, useState } from 'react'
import { setUnauthorizedHandler } from './api.js'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import Footer from './components/Footer.jsx'
import Navbar from './components/Navbar.jsx'
import Toast from './components/Toast.jsx'
import AdminDashboardPage from './pages/AdminDashboardPage.jsx'
import AuthPage from './pages/AuthPage.jsx'
import BookingsPage from './pages/BookingsPage.jsx'
import CategoriesPage from './pages/CategoriesPage.jsx'
import EventDetailsPage from './pages/EventDetailsPage.jsx'
import ExplorePage from './pages/ExplorePage.jsx'
import HomePage from './pages/HomePage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'

function readSession() {
  const token = localStorage.getItem('token')
  if (!token) return null
  return {
    token,
    is_admin: localStorage.getItem('admin') === 'true',
  }
}

export default function App() {
  const [session, setSession] = useState(readSession)
  const [page, setPage] = useState('home')
  const [selectedEventId, setSelectedEventId] = useState(null)
  const [exploreFilters, setExploreFilters] = useState(null)
  const [returnEventId, setReturnEventId] = useState(null)
  const [toast, setToast] = useState(null)

  const notify = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() })
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 4500)
    return () => clearTimeout(timer)
  }, [toast])

  const logout = useCallback(
    (msg = 'You have been logged out.') => {
      localStorage.removeItem('token')
      localStorage.removeItem('admin')
      localStorage.removeItem('user')
      setSession(null)
      setPage('home')
      notify(msg)
    },
    [notify]
  )

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setSession(null)
      setPage('login')
      notify('Your session expired. Please log in again.', 'error')
    })
  }, [notify])

  const navigate = (nextPage) => {
    setPage(nextPage)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const openEvent = (eventId) => {
    setSelectedEventId(eventId)
    navigate('event')
  }

  const searchFromHome = (name) => {
    setExploreFilters(name ? { name } : {})
    navigate('explore')
  }

  const filterByCategory = (category) => {
    setExploreFilters({ category })
    navigate('explore')
  }

  const handleLogin = (data) => {
    localStorage.setItem('token', data.token)
    localStorage.setItem('admin', String(Boolean(data.is_admin)))
    setSession({ token: data.token, is_admin: Boolean(data.is_admin) })
    if (returnEventId) {
      const target = returnEventId
      setReturnEventId(null)
      openEvent(target)
    } else {
      navigate(data.is_admin ? 'admin' : 'home')
    }
  }

  const requireLoginForEvent = (eventId) => {
    setReturnEventId(eventId)
    notify('Please log in or create an account to book tickets.', 'error')
    navigate('login')
  }

  const renderPage = () => {
    if (page === 'home') {
      return (
        <HomePage
          session={session}
          onNavigate={navigate}
          onSearchEvents={searchFromHome}
          onSelectCategory={filterByCategory}
          onSelectEvent={openEvent}
        />
      )
    }
    if (page === 'explore') {
      return <ExplorePage initialFilters={exploreFilters} onSelectEvent={openEvent} />
    }
    if (page === 'categories') {
      return <CategoriesPage onSelectCategory={filterByCategory} onNavigate={navigate} />
    }
    if (page === 'event' && selectedEventId) {
      return (
        <EventDetailsPage
          eventId={selectedEventId}
          session={session}
          onBack={() => navigate('explore')}
          onRequireLogin={requireLoginForEvent}
          onNavigate={navigate}
          notify={notify}
        />
      )
    }
    if (page === 'login' || page === 'register') {
      return (
        <AuthPage
          key={page}
          initialMode={page}
          onLogin={handleLogin}
          notify={notify}
        />
      )
    }
    if (!session) {
      return <AuthPage initialMode="login" onLogin={handleLogin} notify={notify} />
    }
    if (page === 'bookings') {
      return <BookingsPage onSelectEvent={openEvent} onNavigate={navigate} notify={notify} />
    }
    if (page === 'profile') {
      return (
        <ProfilePage
          onLogout={() => logout()}
          onNavigate={navigate}
          onSelectEvent={openEvent}
          notify={notify}
        />
      )
    }
    if (page === 'admin') {
      if (!session.is_admin) {
        return (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center">
            <h2 className="text-xl font-bold text-rose-900">Admin Access Required</h2>
            <p className="mt-2 text-sm text-rose-700">
              Only administrator accounts can access the Admin Dashboard.
            </p>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="mt-5 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white"
            >
              Return Home
            </button>
          </div>
        )
      }
      return <AdminDashboardPage onSelectEvent={openEvent} notify={notify} />
    }
    return (
      <HomePage
        session={session}
        onNavigate={navigate}
        onSearchEvents={searchFromHome}
        onSelectCategory={filterByCategory}
        onSelectEvent={openEvent}
      />
    )
  }

  return (
    <ErrorBoundary>
      <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
        <Navbar
          page={page}
          session={session}
          onNavigate={(p) => {
            if (p === 'explore') setExploreFilters({})
            navigate(p)
          }}
          onLogout={() => logout()}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
          {renderPage()}
        </main>

        <Footer session={session} onNavigate={navigate} />
        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </div>
    </ErrorBoundary>
  )
}
