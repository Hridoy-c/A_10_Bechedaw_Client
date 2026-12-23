'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState, type ReactNode } from 'react'
import {
  AlertCircle,
  ArrowRight,
  Ban,
  CheckCircle2,
  Clock3,
  FileCheck2,
  Loader2,
  PauseCircle,
  RefreshCw,
  ShieldCheck,
  Store,
  XCircle,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  getMySellerApplication,
  type SellerApplicationState,
} from '@/lib/api/seller-application'
import type { SellerApplicationFormValues } from '@/lib/seller-application-form'
import { getSellerApplicationScreen } from '@/lib/seller-application-state'
import { cn } from '@/lib/utils'

import SellerApplicationForm from './seller-application-form'

const errorMessage = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback

function formatDate(value: string | null | undefined) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function LoadingCard() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-3xl border border-ink-200 bg-white p-6 shadow-xl shadow-ink-900/5 sm:p-8"
    >
      <Skeleton className="h-5 w-36" />
      <Skeleton className="mt-3 h-8 w-2/3" />
      <Skeleton className="mt-3 h-4 w-full" />
      <Skeleton className="mt-2 h-4 w-4/5" />
      <div className="mt-7 grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="space-y-2">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-10 w-full rounded-xl" />
          </div>
        ))}
      </div>
      <Skeleton className="mt-5 h-24 w-full rounded-xl" />
      <Skeleton className="mt-6 h-11 w-full rounded-xl" />
      <span className="sr-only">Loading your seller application…</span>
    </div>
  )
}

function StateCard({
  icon: Icon,
  iconClassName,
  eyebrow,
  title,
  description,
  children,
}: {
  icon: typeof Clock3
  iconClassName: string
  eyebrow: string
  title: string
  description: string
  children?: ReactNode
}) {
  return (
    <section className="rounded-3xl border border-ink-200 bg-white p-6 shadow-xl shadow-ink-900/5 sm:p-8">
      <div className="flex flex-col items-center text-center">
        <span
          className={cn(
            'flex h-16 w-16 items-center justify-center rounded-2xl',
            iconClassName,
          )}
        >
          <Icon className="h-8 w-8" aria-hidden />
        </span>
        <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-ink-500">
          {eyebrow}
        </p>
        <h2 className="mt-2 font-heading text-2xl font-bold text-ink-900">
          {title}
        </h2>
        <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink-600">
          {description}
        </p>
      </div>
      {children}
    </section>
  )
}

export default function BecomeSellerView({
  applicantName,
}: {
  applicantName?: string
}) {
  const router = useRouter()
  const [state, setState] = useState<SellerApplicationState | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true)
    else setLoading(true)
    setError(null)

    try {
      setState(await getMySellerApplication())
    } catch (loadError) {
      setError(
        errorMessage(loadError, 'Could not load your seller application.'),
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    queueMicrotask(() => {
      if (!cancelled) void load()
    })
    return () => {
      cancelled = true
    }
  }, [load])

  const status = state?.status ?? 'none'
  const application = state?.application

  useEffect(() => {
    if (status !== 'approved') return
    router.replace('/dashboard/seller')
    router.refresh()
  }, [status, router])

  const screen = getSellerApplicationScreen(state)
  const pendingWithApplication = screen === 'pending'
  const showForm = screen === 'form'

  const initialValues: Partial<SellerApplicationFormValues> = {
    phone: application?.applicant.phone ?? '',
    businessName: application?.businessName ?? '',
    businessDescription: application?.businessDescription ?? '',
    businessAddress: application?.address ?? '',
    nidNumber: application?.nidNumber ?? '',
  }

  const handleSubmitted = async () => {
    await load(true)
    router.refresh()
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-12">
      <aside className="space-y-6 lg:sticky lg:top-24">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary-700">
            Seller application
          </p>
          <h2 className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
            Start selling on Bechedaw
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-600 sm:text-base">
            Tell us about your business and upload one verification document.
            An administrator reviews every application before seller tools and
            listings are unlocked.
          </p>
          {applicantName && (
            <p className="mt-3 text-sm font-medium text-ink-700">
              Signed in as {applicantName}.
            </p>
          )}
        </div>

        <ol className="space-y-4 rounded-2xl border border-ink-200 bg-ink-50/70 p-5">
          {[
            {
              icon: Store,
              title: 'Share your business details',
              text: 'Add your business name, contact number, address and what you sell.',
            },
            {
              icon: FileCheck2,
              title: 'Upload one verification document',
              text: 'An NID or supporting document in PDF, PNG, JPEG or WEBP format, up to 5MB.',
            },
            {
              icon: ShieldCheck,
              title: 'Wait for admin review',
              text: 'You can track the decision from your seller application status page.',
            },
          ].map(({ icon: Icon, title, text }, index) => (
            <li key={title} className="flex gap-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-primary-700 shadow-xs ring-1 ring-ink-100">
                <Icon className="h-4 w-4" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-ink-900">
                  {index + 1}. {title}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-ink-600 sm:text-sm">
                  {text}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <div className="flex items-start gap-3 rounded-2xl border border-primary-100 bg-primary-50/70 p-4">
          <ShieldCheck
            className="mt-0.5 h-5 w-5 shrink-0 text-primary-700"
            aria-hidden
          />
          <p className="text-xs leading-relaxed text-primary-900 sm:text-sm">
            Verification documents are stored privately and are only visible to
            administrators during review. By applying, you agree to our{' '}
            <Link
              href="/terms"
              className="font-semibold underline underline-offset-2 hover:text-primary-700"
            >
              Terms &amp; Conditions
            </Link>
            .
          </p>
        </div>
      </aside>

      <div>
        {loading ? (
          <LoadingCard />
        ) : error ? (
          <div className="rounded-3xl border border-red-200 bg-white p-8 text-center shadow-xl shadow-ink-900/5">
            <AlertCircle
              className="mx-auto h-9 w-9 text-red-600"
              aria-hidden
            />
            <h2 className="mt-3 font-heading text-xl font-bold text-ink-900">
              Couldn&apos;t load your application
            </h2>
            <p className="mt-1 text-sm text-ink-600">{error}</p>
            <Button
              type="button"
              onClick={() => void load()}
              className="mt-5 h-10 rounded-xl bg-primary-700 px-5 text-white hover:bg-primary-800"
            >
              Try again
            </Button>
          </div>
        ) : screen === 'approved' ? (
          <StateCard
            icon={CheckCircle2}
            iconClassName="bg-emerald-100 text-emerald-700"
            eyebrow="Application approved"
            title="You're an approved seller"
            description="Opening your seller dashboard now."
          >
            <div className="mt-6 flex justify-center">
              <Link
                href="/dashboard/seller"
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary-700 px-5 text-sm font-semibold text-white hover:bg-primary-800"
              >
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                Go to seller dashboard
              </Link>
            </div>
          </StateCard>
        ) : screen === 'blocked' ? (
          <StateCard
            icon={status === 'banned' ? Ban : PauseCircle}
            iconClassName={
              status === 'banned'
                ? 'bg-slate-800 text-white'
                : 'bg-orange-100 text-orange-800'
            }
            eyebrow={`Account status: ${status}`}
            title={
              status === 'banned'
                ? 'Seller access is unavailable'
                : 'Seller operations are suspended'
            }
            description={
              status === 'banned'
                ? 'This account cannot submit a seller application or access seller features.'
                : 'Seller operations are temporarily unavailable for this account. Contact support if you need help with your account.'
            }
          >
            <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
              <Button
                type="button"
                variant="outline"
                render={<Link href="/contact" />}
                className="h-10 rounded-xl px-5"
              >
                Contact support
              </Button>
              <Button
                type="button"
                variant="outline"
                render={<Link href="/dashboard/seller/application-status" />}
                className="h-10 rounded-xl px-5"
              >
                View application status
              </Button>
            </div>
          </StateCard>
        ) : pendingWithApplication ? (
          <StateCard
            icon={Clock3}
            iconClassName="bg-amber-100 text-amber-800"
            eyebrow="Application status: pending"
            title="Your application is under review"
            description="An administrator will review your business details and verification document. Seller tools become available after approval."
          >
            {application && (
              <dl className="mt-7 grid gap-4 rounded-2xl border border-ink-100 bg-ink-50/70 p-4 text-left sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-medium text-ink-500">
                    Business name
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-ink-900">
                    {application.businessName ?? '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-ink-500">
                    Submitted
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-ink-900">
                    {formatDate(application.appliedAt ?? application.createdAt)}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs font-medium text-ink-500">
                    Business address
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-ink-900">
                    {application.address ?? '—'}
                  </dd>
                </div>
              </dl>
            )}

            <div className="mt-7 flex flex-col justify-center gap-2.5 sm:flex-row">
              <Button
                type="button"
                variant="outline"
                onClick={() => void load(true)}
                disabled={refreshing}
                className="h-10 rounded-xl px-5"
              >
                <RefreshCw
                  className={cn('h-4 w-4', refreshing && 'animate-spin')}
                  aria-hidden
                />
                {refreshing ? 'Checking…' : 'Check status again'}
              </Button>
              <Button
                type="button"
                render={<Link href="/dashboard/seller/application-status" />}
                className="h-10 rounded-xl bg-primary-700 px-5 text-white hover:bg-primary-800"
              >
                Open application status
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Button>
            </div>
          </StateCard>
        ) : showForm ? (
          <section className="rounded-3xl border border-ink-200 bg-white p-6 shadow-xl shadow-ink-900/5 sm:p-8">
            {status === 'rejected' && (
              <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4">
                <div className="flex items-start gap-3">
                  <XCircle
                    className="mt-0.5 h-5 w-5 shrink-0 text-red-600"
                    aria-hidden
                  />
                  <div>
                    <h2 className="text-sm font-bold text-red-900">
                      Your previous application was not approved
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-red-800">
                      Reason:{' '}
                      {application?.rejectionReason ??
                        'No reason was provided. Update your details or contact support.'}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-red-700 sm:text-sm">
                      Update the details below and submit again. You will need
                      to upload your verification document again.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {status === 'pending' && !pendingWithApplication && (
              <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4">
                <div className="flex items-start gap-3">
                  <Clock3
                    className="mt-0.5 h-5 w-5 shrink-0 text-amber-700"
                    aria-hidden
                  />
                  <p className="text-sm leading-relaxed text-amber-900">
                    Your seller account is pending verification, but your
                    application details were not submitted yet. Complete the
                    form below to finish your application.
                  </p>
                </div>
              </div>
            )}

            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary-700">
                {status === 'rejected' ? 'Resubmission' : 'Application form'}
              </p>
              <h2 className="mt-1.5 font-heading text-2xl font-bold text-ink-900">
                {status === 'rejected'
                  ? 'Update and resubmit your application'
                  : 'Apply to become a seller'}
              </h2>
              <p className="mt-1.5 text-sm text-ink-600">
                All fields are required except the NID number. Your information
                is sent securely for administrator review.
              </p>
            </div>

            <SellerApplicationForm
              key={`${application?.id ?? 'new'}-${status}`}
              initialValues={initialValues}
              onSubmitted={handleSubmitted}
            />
          </section>
        ) : null}
      </div>
    </div>
  )
}
