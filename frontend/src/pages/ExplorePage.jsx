import { useCallback, useEffect, useState } from 'react'
import { eventsApi } from '../api.js'
import EventCard from '../components/EventCard.jsx'

const EMPTY_FILTERS = {
  name: '',
  venue: '',
  category: '',
  date_from: '',
  date_to: '',
  min_price: '',
  max_price: '',
  sort_by: 'date_asc',
}

export default function ExplorePage({ initialFilters, onSelectEvent }) {
  const [filters, setFilters] = useState({ ...EMPTY_FILTERS, ...initialFilters })
  const [events, setEvents] = useState(null)
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (initialFilters) {
      setFilters((prev) => ({ ...EMPTY_FILTERS, ...prev, ...initialFilters }))
    }
  }, [initialFilters])

  useEffect(() => {
    eventsApi.categories().then(setCategories).catch(() => {})
  }, [])

  const loadEvents = useCallback(async (activeFilters) => {
    setLoading(true)
    setError('')
    try {
      const data = await eventsApi.listPublic(activeFilters)
      setEvents(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadEvents(filters)
  }, [filters, loadEvents])

  const updateField = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
  }

  const clearAll = () => setFilters(EMPTY_FILTERS)

  const hasActiveFilters = Object.entries(filters).some(
    ([k, v]) => k !== 'sort_by' && v !== ''
  )

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Explore Events</h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Search by name, venue, category, date range, or price to find the right event.
        </p>
      </div>

      {/* Filters Panel */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="f-name" className="mb-1.5 block text-xs font-semibold text-slate-600">
              Event Name
            </label>
            <input
              id="f-name"
              type="text"
              value={filters.name}
              onChange={(e) => updateField('name', e.target.value)}
              placeholder="Search event title..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400"
            />
          </div>

          <div>
            <label htmlFor="f-venue" className="mb-1.5 block text-xs font-semibold text-slate-600">
              Venue / Location
            </label>
            <input
              id="f-venue"
              type="text"
              value={filters.venue}
              onChange={(e) => updateField('venue', e.target.value)}
              placeholder="Search venue or city..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400"
            />
          </div>

          <div>
            <label htmlFor="f-category" className="mb-1.5 block text-xs font-semibold text-slate-600">
              Category
            </label>
            <select
              id="f-category"
              value={filters.category}
              onChange={(e) => updateField('category', e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.category} value={c.category}>
                  {c.category} ({c.count})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="f-sort" className="mb-1.5 block text-xs font-semibold text-slate-600">
              Sort By
            </label>
            <select
              id="f-sort"
              value={filters.sort_by}
              onChange={(e) => updateField('sort_by', e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900"
            >
              <option value="date_asc">Date: Soonest First</option>
              <option value="date_desc">Date: Latest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>

          <div>
            <label htmlFor="f-date-from" className="mb-1.5 block text-xs font-semibold text-slate-600">
              From Date
            </label>
            <input
              id="f-date-from"
              type="date"
              value={filters.date_from}
              onChange={(e) => updateField('date_from', e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
            />
          </div>

          <div>
            <label htmlFor="f-date-to" className="mb-1.5 block text-xs font-semibold text-slate-600">
              To Date
            </label>
            <input
              id="f-date-to"
              type="date"
              value={filters.date_to}
              onChange={(e) => updateField('date_to', e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
            />
          </div>

          <div>
            <label htmlFor="f-min-price" className="mb-1.5 block text-xs font-semibold text-slate-600">
              Min Price (₹)
            </label>
            <input
              id="f-min-price"
              type="number"
              min="0"
              value={filters.min_price}
              onChange={(e) => updateField('min_price', e.target.value)}
              placeholder="0"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
            />
          </div>

          <div>
            <label htmlFor="f-max-price" className="mb-1.5 block text-xs font-semibold text-slate-600">
              Max Price (₹)
            </label>
            <input
              id="f-max-price"
              type="number"
              min="0"
              value={filters.max_price}
              onChange={(e) => updateField('max_price', e.target.value)}
              placeholder="Any"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <p className="text-xs font-medium text-slate-500">
            {loading
              ? 'Searching events…'
              : `Showing ${events?.length ?? 0} upcoming ${events?.length === 1 ? 'event' : 'events'}`}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAll}
              className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
            >
              Clear all filters
            </button>
          )}
        </div>
      </section>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-800">
          {error}
        </div>
      )}

      {/* Results Grid */}
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-80 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : events?.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <h3 className="text-lg font-bold text-slate-900">No matching events found</h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            We couldn&apos;t find any upcoming events matching your current filters. Try broadening your search or clearing filters.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAll}
              className="mt-6 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events?.map((ev) => (
            <EventCard key={ev.id} event={ev} onSelect={onSelectEvent} />
          ))}
        </div>
      )}
    </div>
  )
}
