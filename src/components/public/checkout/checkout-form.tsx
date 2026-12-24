
'use client'

import {
  useEffect,
  useId,
  useState,
  type FocusEvent,
  type FormEvent,
} from 'react'
import { toast } from 'sonner'
import { CreditCard, Loader2Icon, Lock } from 'lucide-react'

import Field from '@/components/auth/Field'
import { formatPrice } from '@/components/public/listing-details/format'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  NativeSelect,
  NativeSelectOption,
} from '@/components/ui/native-select'
import { Textarea } from '@/components/ui/textarea'
import { getMyProfile } from '@/lib/api/profile'
import { BD_DIVISIONS, BD_LOCATIONS } from '@/lib/data/bd-locations'
import { cn } from '@/lib/utils'
import { createCheckoutSession } from '@/lib/actions/payments'

import {
  cleanPhone,
  validateCheckout,
  type CheckoutValues,
  type PaymentMethod,
} from './checkout-validation'

const PAYMENT_OPTIONS: {
  value: PaymentMethod
  title: string
  text: string
}[] = [
  {
    value: 'stripe',
    title: 'Stripe Online Payment',
    text: 'Pay online with your card through Stripe.',
  },
]

const selectClass =
  'w-full [&>select]:h-10 [&>select]:rounded-xl [&>select]:border-ink-200 [&>select]:bg-white [&>select]:px-3.5 [&>select]:text-base sm:[&>select]:text-sm'

type Props = {
  listingId: string
  total: number
  defaultName: string
  defaultEmail: string
}

function SelectField({
  label,
  value,
  onChange,
  onBlur,
  options,
  placeholder,
  error,
  disabled,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  onBlur: (event: FocusEvent<HTMLSelectElement>) => void
  options: readonly string[]
  placeholder: string
  error?: string
  disabled?: boolean
}) {
  const id = useId()

  return (
    <div className="space-y-1">
      <Label
        htmlFor={id}
        className="text-[13px] font-semibold text-ink-800"
      >
        {label}
      </Label>

      <NativeSelect
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(
          selectClass,
          error && '[&>select]:border-red-500',
        )}
      >
        <NativeSelectOption value="">
          {placeholder}
        </NativeSelectOption>

        {options.map((option) => (
          <NativeSelectOption key={option} value={option}>
            {option}
          </NativeSelectOption>
        ))}
      </NativeSelect>

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-xs font-medium text-red-700"
        >
          {error}
        </p>
      )}
    </div>
  )
}

export default function CheckoutForm({
  listingId,
  total,
  defaultName,
  defaultEmail,
}: Props) {
  const instructionsId = useId()

  const [values, setValues] = useState<CheckoutValues>({
    fullName: defaultName,
    email: defaultEmail,
    phone: '',
    division: '',
    district: '',
    area: '',
    address: '',
    instructions: '',
    paymentMethod: 'stripe',
  })

  const [touched, setTouched] = useState<
    Partial<Record<keyof CheckoutValues, boolean>>
  >({})

  const [submitted, setSubmitted] = useState(false)
  const [placing, setPlacing] = useState(false)

  // Prefill saved profile information.
  useEffect(() => {
    let cancelled = false

    getMyProfile()
      .then(({ user }) => {
        if (cancelled) return

        setValues((current) => ({
          ...current,
          phone: current.phone || user.phone || '',
          address: current.address || user.address || '',
        }))
      })
      .catch(() => {
        // Profile prefill is optional.
      })

    return () => {
      cancelled = true
    }
  }, [])

  const allErrors = validateCheckout(values)

  const errorFor = (field: keyof CheckoutValues) =>
    submitted || touched[field]
      ? allErrors[field]
      : undefined

  const patch = (next: Partial<CheckoutValues>) => {
    setValues((current) => ({
      ...current,
      ...next,
    }))
  }

  const touch = (field: keyof CheckoutValues) => {
    setTouched((current) => ({
      ...current,
      [field]: true,
    }))
  }

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault()

    if (placing) return

    setSubmitted(true)

    const errors = validateCheckout(values)

    if (Object.keys(errors).length > 0) {
      toast.error('Please fix the highlighted fields.')
      return
    }

    setPlacing(true)

    const toastId = toast.loading(
      'Connecting to secure payment...',
    )

    try {
      /*
       * IMPORTANT:
       * Backend expects:
       * delivery.name
       * delivery.phone
       * delivery.address
       * delivery.city
       * delivery.postalCode
       * delivery.note
       */
      const { url } = await createCheckoutSession({
        listingId,

        delivery: {
          name: values.fullName.trim(),

          phone: cleanPhone(values.phone),

          address: values.address.trim(),

          city: [
            values.area.trim(),
            values.district,
            values.division,
          ]
            .filter(Boolean)
            .join(', '),

          postalCode: '',

          note: values.instructions.trim(),
        },
      })

      if (!url) {
        throw new Error(
          'Payment checkout URL was not returned.',
        )
      }

      toast.success('Redirecting to Stripe...', {
        id: toastId,
      })

      window.location.href = url
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Could not start payment. Please try again.',
        {
          id: toastId,
        },
      )

      setPlacing(false)
    }
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="min-w-0 space-y-6"
    >
      {/* Delivery information */}
      <section className="space-y-4 rounded-2xl border border-ink-100 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-base font-semibold text-ink-900">
          Delivery information
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Full name"
            autoComplete="name"
            value={values.fullName}
            onChange={(e) =>
              patch({ fullName: e.target.value })
            }
            onBlur={() => touch('fullName')}
            maxLength={80}
            error={errorFor('fullName')}
            disabled={placing}
          />

          <Field
            label="Email address"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={values.email}
            onChange={(e) =>
              patch({ email: e.target.value })
            }
            onBlur={() => touch('email')}
            error={errorFor('email')}
            disabled={placing}
          />
        </div>

        <Field
          label="Phone number"
          type="tel"
          autoComplete="tel"
          placeholder="01XXXXXXXXX"
          value={values.phone}
          onChange={(e) =>
            patch({ phone: e.target.value })
          }
          onBlur={() => touch('phone')}
          error={errorFor('phone')}
          disabled={placing}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            label="Division"
            value={values.division}
            onChange={(division) =>
              patch({
                division,
                district: '',
              })
            }
            onBlur={() => touch('division')}
            options={BD_DIVISIONS}
            placeholder="Select division"
            error={errorFor('division')}
            disabled={placing}
          />

          <SelectField
            label="District"
            value={values.district}
            onChange={(district) =>
              patch({ district })
            }
            onBlur={() => touch('district')}
            options={BD_LOCATIONS[values.division] ?? []}
            placeholder={
              values.division
                ? 'Select district'
                : 'Select division first'
            }
            error={errorFor('district')}
            disabled={placing || !values.division}
          />
        </div>

        <Field
          label="Area / City"
          autoComplete="address-level2"
          placeholder="e.g. Agrabad"
          value={values.area}
          onChange={(e) =>
            patch({ area: e.target.value })
          }
          onBlur={() => touch('area')}
          maxLength={80}
          error={errorFor('area')}
          disabled={placing}
        />

        <div className="space-y-1">
          <Label
            htmlFor="checkout-address"
            className="text-[13px] font-semibold text-ink-800"
          >
            Full delivery address
          </Label>

          <Textarea
            id="checkout-address"
            rows={3}
            maxLength={200}
            placeholder="House, road, landmark"
            value={values.address}
            onChange={(e) =>
              patch({ address: e.target.value })
            }
            onBlur={() => touch('address')}
            disabled={placing}
            aria-invalid={Boolean(errorFor('address'))}
            className={cn(
              'rounded-xl',
              errorFor('address') && 'border-red-500',
            )}
          />

          {errorFor('address') && (
            <p
              role="alert"
              className="text-xs font-medium text-red-700"
            >
              {errorFor('address')}
            </p>
          )}
        </div>

        <div className="space-y-1">
          <Label
            htmlFor={instructionsId}
            className="text-[13px] font-semibold text-ink-800"
          >
            Delivery instructions
            <span className="ml-1.5 text-xs font-normal text-ink-500">
              (optional)
            </span>
          </Label>

          <Textarea
            id={instructionsId}
            rows={2}
            maxLength={300}
            placeholder="Preferred time, gate code, nearby landmark..."
            value={values.instructions}
            onChange={(e) =>
              patch({ instructions: e.target.value })
            }
            disabled={placing}
            className="rounded-xl"
          />

          {errorFor('instructions') && (
            <p
              role="alert"
              className="text-xs font-medium text-red-700"
            >
              {errorFor('instructions')}
            </p>
          )}
        </div>
      </section>

      {/* Payment method */}
      <fieldset
        disabled={placing}
        className="space-y-3 rounded-2xl border border-ink-100 bg-white p-5 shadow-sm sm:p-6"
      >
        <legend className="sr-only">
          Payment method
        </legend>

        <h2 className="text-base font-semibold text-ink-900">
          Payment method
        </h2>

        <div className="grid gap-3">
          {PAYMENT_OPTIONS.map(
            ({ value, title, text }) => {
              const selected =
                values.paymentMethod === value

              return (
                <label
                  key={value}
                  className={cn(
                    'flex cursor-pointer items-center gap-3 rounded-xl border bg-white p-3.5 transition-all has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary-700',
                    selected
                      ? 'border-primary-700 bg-primary-50/70 ring-1 ring-primary-700'
                      : 'border-ink-200 hover:border-ink-300',
                  )}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={value}
                    checked={selected}
                    onChange={() =>
                      patch({ paymentMethod: value })
                    }
                    className="sr-only"
                  />

                  <span
                    className={cn(
                      'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg',
                      selected
                        ? 'bg-primary-700 text-white'
                        : 'bg-ink-50 text-ink-600',
                    )}
                  >
                    <CreditCard
                      className="h-5 w-5"
                      aria-hidden
                    />
                  </span>

                  <span>
                    <span className="block text-sm font-bold text-ink-900">
                      {title}
                    </span>

                    <span className="block text-xs leading-snug text-ink-500">
                      {text}
                    </span>
                  </span>
                </label>
              )
            },
          )}
        </div>
      </fieldset>

      {/* Submit */}
      <Button
        type="submit"
        disabled={placing}
        className="h-12 w-full rounded-xl bg-primary-700 text-base font-semibold text-white hover:bg-primary-900"
      >
        {placing ? (
          <Loader2Icon
            className="h-5 w-5 animate-spin"
            aria-hidden
          />
        ) : (
          <Lock
            className="h-4 w-4"
            aria-hidden
          />
        )}

        {placing
          ? 'Redirecting to payment...'
          : `Pay ${formatPrice(total)} with Stripe`}
      </Button>
    </form>
  )
}
