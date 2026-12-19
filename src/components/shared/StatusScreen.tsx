import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

type Tone = 'primary' | 'secondary' | 'rose'

const TONES: Record<Tone, { ring: string; icon: string; code: string }> = {
  primary: {
    ring: 'bg-primary-50 ring-primary-100',
    icon: 'bg-primary-100 text-primary-700',
    code: 'text-primary-700',
  },
  secondary: {
    ring: 'bg-secondary-50 ring-secondary-100',
    icon: 'bg-secondary-100 text-secondary-700',
    code: 'text-secondary-700',
  },
  rose: {
    ring: 'bg-rose-50 ring-rose-100',
    icon: 'bg-rose-100 text-rose-600',
    code: 'text-rose-600',
  },
}

type Props = {
  icon: LucideIcon
  code: string
  title: string
  description: string
  tone?: Tone
  children?: ReactNode // action buttons
}

export default function StatusScreen({
  icon: Icon,
  code,
  title,
  description,
  tone = 'primary',
  children,
}: Props) {
  const t = TONES[tone]

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink-50 px-4 py-16">
      {/* dot backdrop */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-50 [background-image:radial-gradient(var(--color-ink-200)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]"
      />

      <section className="relative w-full max-w-lg rounded-3xl border border-ink-100 bg-white p-8 text-center shadow-xl shadow-primary-900/5 sm:p-12">
        <div
          className={`mx-auto flex h-28 w-28 items-center justify-center rounded-full ring-8 ${t.ring}`}
        >
          <span className={`flex h-16 w-16 items-center justify-center rounded-2xl ${t.icon}`}>
            <Icon className="h-8 w-8" strokeWidth={1.75} aria-hidden />
          </span>
        </div>

        <p className={`mt-6 font-heading text-sm font-bold uppercase tracking-[0.25em] ${t.code}`}>
          {code}
        </p>
        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-ink-900 sm:text-4xl">
          {title}
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-ink-500 sm:text-base">
          {description}
        </p>

        {children && (
          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            {children}
          </div>
        )}
      </section>
    </main>
  )
}