export default function DashboardLoading() {
  return (
    <div
      className="flex min-h-dvh items-center justify-center bg-ink-50 px-6"
      role="status"
      aria-live="polite"
    >
      <div className="w-full max-w-sm animate-pulse">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-primary-100">
          <span className="h-5 w-5 rounded-md bg-primary-300" />
        </div>
        <div className="mx-auto mt-4 h-3 w-28 rounded-full bg-ink-200" />
        <div className="mt-8 space-y-3 rounded-2xl border border-ink-100 bg-white p-5 shadow-sm">
          <div className="h-3 w-2/3 rounded-full bg-ink-100" />
          <div className="h-3 w-1/2 rounded-full bg-ink-100" />
          <div className="h-20 rounded-xl bg-ink-50" />
        </div>
        <span className="sr-only">Loading dashboard...</span>
      </div>
    </div>
  );
}
