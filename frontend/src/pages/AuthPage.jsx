import { useState } from 'react'
import { authApi } from '../api.js'

export default function AuthPage({ initialMode = 'login', onLogin, notify }) {
  const [isSignup, setIsSignup] = useState(initialMode === 'register')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.')
      return
    }
    setBusy(true)
    try {
      if (isSignup) {
        await authApi.register({ email: email.trim(), password, name: name.trim() })
      }
      const data = await authApi.login({ email: email.trim(), password })
      notify(isSignup ? 'Account created! Welcome to Stubs.' : 'Welcome back!')
      onLogin(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto my-8 max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
      <div className="text-center">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600 text-lg font-extrabold text-white">
          S
        </span>
        <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
          {isSignup ? 'Create your account' : 'Welcome back'}
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          {isSignup
            ? 'Join Stubs to book tickets and manage your events.'
            : 'Log in to book tickets and view your bookings.'}
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm font-medium text-rose-800"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {isSignup && (
          <div>
            <label htmlFor="auth-name" className="mb-1.5 block text-xs font-semibold text-slate-600">
              Full Name
            </label>
            <input
              id="auth-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Dharshini"
              maxLength={100}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
            />
          </div>
        )}

        <div>
          <label htmlFor="auth-email" className="mb-1.5 block text-xs font-semibold text-slate-600">
            Email Address
          </label>
          <input
            id="auth-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="auth-pass" className="mb-1.5 block text-xs font-semibold text-slate-600">
            Password
          </label>
          <div className="relative">
            <input
              id="auth-pass"
              type={showPass ? 'text' : 'password'}
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 pr-16 text-sm text-slate-900"
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className="absolute top-1/2 right-3 -translate-y-1/2 text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              {showPass ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-60"
        >
          {busy
            ? isSignup
              ? 'Creating account…'
              : 'Logging in…'
            : isSignup
            ? 'Create Account'
            : 'Log In'}
        </button>
      </form>

      <div className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-600">
        {isSignup ? 'Already have an account?' : "Don't have an account yet?"}{' '}
        <button
          type="button"
          onClick={() => {
            setIsSignup(!isSignup)
            setError('')
          }}
          className="font-bold text-indigo-600 hover:text-indigo-700"
        >
          {isSignup ? 'Log in' : 'Register'}
        </button>
      </div>
    </div>
  )
}
