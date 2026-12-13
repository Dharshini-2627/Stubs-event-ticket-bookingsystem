import { formatDateTime, formatMoney, getCategoryStyle, getEventImage } from '../utils/format.js'

export default function EventCard({ event, onSelect }) {
  const started = new Date(event.starts_at) <= new Date()
  const soldOut = event.seats < 1
  const lowSeats = !soldOut && event.seats <= 15

  return (
    <article
      onClick={() => onSelect(event.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect(event.id)
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`View details for ${event.name}`}
      className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition duration-200 hover:-translate-y-1 hover:shadow-lg focus-visible:ring-2 focus-visible:ring-indigo-600"
    >
      <div className="relative h-48 w-full overflow-hidden bg-slate-200">
        <img
          src={getEventImage(event)}
          alt={event.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
        <span
          className={`absolute top-3 left-3 rounded-full border px-3 py-1 text-xs font-semibold backdrop-blur-xs ${getCategoryStyle(
            event.category
          )}`}
        >
          {event.category}
        </span>
        {event.featured && (
          <span className="absolute top-3 right-3 rounded-full bg-amber-400 px-2.5 py-1 text-xs font-bold text-slate-950 shadow-xs">
            Featured
          </span>
        )}
        <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between text-xs font-medium text-white">
          <span>{formatDateTime(event.starts_at)}</span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 text-lg font-bold text-slate-900 group-hover:text-indigo-600">
          {event.name}
        </h3>
        <p className="mt-1.5 line-clamp-1 text-sm text-slate-500">{event.venue}</p>

        <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4">
          <div>
            <span className="text-xs font-medium text-slate-400">From</span>
            <p className="text-lg font-extrabold text-slate-900">{formatMoney(event.price)}</p>
          </div>
          {started ? (
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
              Event Started
            </span>
          ) : soldOut ? (
            <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
              Sold Out
            </span>
          ) : (
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                lowSeats ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              {event.seats} {event.seats === 1 ? 'seat' : 'seats'} left
            </span>
          )}
        </div>
      </div>
    </article>
  )
}
