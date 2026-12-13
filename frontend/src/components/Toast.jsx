export default function Toast({ toast, onDismiss }) {
  if (!toast) return null
  const isError = toast.type === 'error'
  return (
    <div className="fixed right-4 bottom-4 z-50 max-w-sm animate-fade-in">
      <div
        role="status"
        className={`flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg ${
          isError
            ? 'border-rose-200 bg-rose-50 text-rose-900'
            : 'border-emerald-200 bg-emerald-50 text-emerald-900'
        }`}
      >
        <span className="mt-0.5 text-lg leading-none" aria-hidden="true">
          {isError ? '⚠️' : '✓'}
        </span>
        <p className="flex-1 text-sm font-medium">{toast.message}</p>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="rounded-lg px-1.5 py-0.5 text-xs font-semibold opacity-70 hover:opacity-100"
        >
          ✕
        </button>
      </div>
    </div>
  )
}
