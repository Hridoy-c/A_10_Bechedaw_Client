export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[60vh] flex-col items-center justify-center gap-5 bg-ink-50"
    >
      <div className="relative h-16 w-16">
        <span className="absolute inset-0 rounded-full border-4 border-primary-100" />
        <span className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-primary-700 motion-reduce:animate-none" />
        <span className="absolute inset-3 rounded-full bg-primary-50" />
      </div>

      <div className="text-center">
        <p className="font-heading text-base font-semibold text-ink-900">Loading</p>
        <p className="mt-1 animate-pulse text-sm text-ink-500 motion-reduce:animate-none">
          Just a moment...
        </p>
      </div>
    </div>
  )
}