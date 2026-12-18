export default function SkeletonCard({ view = 'grid' }: { view?: string }) {
  const isList = view === 'list'

  return (
    <div
      aria-hidden
      className={`flex animate-pulse flex-col overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-sm ${
        isList ? 'sm:flex-row' : ''
      }`}
    >
      <div
        className={`aspect-[4/3] bg-ink-100 ${
          isList ? 'sm:aspect-auto sm:min-h-[200px] sm:w-72 sm:shrink-0' : ''
        }`}
      />
      <div className={`flex flex-1 flex-col gap-3 px-5 pb-5 ${isList ? 'pt-6 sm:pt-5' : 'pt-7'}`}>
        <div className="h-3 w-20 rounded bg-ink-100" />
        <div className="h-4 w-3/4 rounded bg-ink-100" />
        <div className="space-y-2">
          <div className="h-3 w-full rounded bg-ink-100" />
          <div className="h-3 w-2/3 rounded bg-ink-100" />
        </div>
        <div className="h-3 w-24 rounded bg-ink-100" />
        <div className={`mt-2 h-10 rounded-xl bg-ink-100 ${isList ? 'sm:w-36' : ''}`} />
      </div>
    </div>
  )
}
