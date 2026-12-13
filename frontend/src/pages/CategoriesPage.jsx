import { useEffect, useState } from 'react'
import { eventsApi } from '../api.js'
import { getCategoryStyle } from '../utils/format.js'

const CATEGORY_DESCRIPTIONS = {
  concert: 'Live music performances, indie festivals, symphonies, and acoustic nights.',
  comedy: 'Stand-up specials, improv nights, and open-mic comedy showcases.',
  tech: 'Developer conferences, AI summits, product meetups, and hackathons.',
  theatre: 'Stage plays, musicals, contemporary drama, and classic revivals.',
  sports: 'Community runs, marathons, tournaments, and outdoor fitness events.',
  workshop: 'Hands-on creative classes, pottery, design, and culinary sessions.',
}

export default function CategoriesPage({ onSelectCategory, onNavigate }) {
  const [categories, setCategories] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    eventsApi
      .categories()
      .then(setCategories)
      .catch((err) => setError(err.message))
  }, [])

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Event Categories</h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Browse upcoming experiences organized by interest.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('explore')}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          View All Events
        </button>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-800">
          {error}
        </div>
      )}

      {!categories ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-40 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <h3 className="text-lg font-bold text-slate-900">No categories available yet</h3>
          <p className="mt-2 text-sm text-slate-500">
            Upcoming event categories will appear here as soon as events are scheduled.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => {
            const desc =
              CATEGORY_DESCRIPTIONS[cat.category.toLowerCase()] ||
              `Explore upcoming ${cat.category.toLowerCase()} events happening near you.`
            return (
              <button
                key={cat.category}
                type="button"
                onClick={() => onSelectCategory(cat.category)}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-xs transition hover:-translate-y-1 hover:border-indigo-300 hover:shadow-lg"
              >
                <div>
                  <span
                    className={`inline-block rounded-full border px-3 py-1 text-xs font-semibold ${getCategoryStyle(
                      cat.category
                    )}`}
                  >
                    {cat.count} {cat.count === 1 ? 'Upcoming Event' : 'Upcoming Events'}
                  </span>
                  <h2 className="mt-4 text-xl font-extrabold text-slate-900 group-hover:text-indigo-600">
                    {cat.category}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-500">{desc}</p>
                </div>
                <span className="mt-5 inline-flex items-center text-sm font-semibold text-indigo-600">
                  Browse {cat.category} →
                </span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
