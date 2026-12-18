import type { ListingSpec } from './types'

export default function ListingSpecs({ specs }: { specs: ListingSpec[] }) {
  return (
    <section className="rounded-2xl border border-ink-100 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="specs-heading">
      <h2 id="specs-heading" className="font-heading text-lg font-semibold text-ink-900">
        Specifications
      </h2>
      <dl className="mt-4 divide-y divide-ink-100">
        {specs.map((spec) => (
          <div key={spec.label} className="flex items-start justify-between gap-4 py-3 text-sm">
            <dt className="text-ink-500">{spec.label}</dt>
            <dd className="text-right font-medium text-ink-900">{spec.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}