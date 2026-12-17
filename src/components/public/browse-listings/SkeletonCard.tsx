export default function SkeletonCard({ view = 'grid' }) {
  const isList = view === 'list'

  return (
    <div
      aria-hidden
      className={`flex animate-pulse flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-[#0F1F2E]/[0.07] ${
        isList ? 'sm:flex-row' : ''
      }`}
    >
      <div
        className={`aspect-[4/3] bg-slate-200 ${isList ? 'sm:aspect-auto sm:min-h-[200px] sm:w-72 sm:shrink-0' : ''}`}
      />
      <div className={`flex flex-1 flex-col gap-3 px-4 pb-4 ${isList ? 'pt-6' : 'pt-7'}`}>
        <div className="h-3 w-20 rounded bg-slate-200" />
        <div className="h-4 w-3/4 rounded bg-slate-200" />
        <div className="space-y-2">
          <div className="h-3 w-full rounded bg-slate-200" />
          <div className="h-3 w-2/3 rounded bg-slate-200" />
        </div>
        <div className="h-3 w-24 rounded bg-slate-200" />
        <div className={`mt-2 h-9 rounded-lg bg-slate-200 ${isList ? 'sm:w-32' : ''}`} />
      </div>
    </div>
  )
}