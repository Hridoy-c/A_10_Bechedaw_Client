'use client'

import Link from 'next/link'
import { useState, type ChangeEvent, type FormEvent } from 'react'
import { AlertCircle, FileText, Loader2, Send, Upload } from 'lucide-react'
import { toast } from 'sonner'

import Field from '@/components/auth/Field'
import { Button } from '@/components/ui/button'
import {
  SELLER_DOCUMENT_HINT,
  SELLER_DOCUMENT_TYPES,
  isValidSellerDocument,
  readFileAsDataUrl,
  validateSellerApplicationForm,
  type SellerApplicationFormField,
  type SellerApplicationFormValues,
} from '@/lib/seller-application-form'
import {
  submitSellerApplication,
  type SellerApplicationPayload,
} from '@/lib/api/seller-application'
import { cn } from '@/lib/utils'

const DEFAULT_VALUES: SellerApplicationFormValues = {
  phone: '',
  businessName: '',
  businessDescription: '',
  businessAddress: '',
  nidNumber: '',
  document: null,
  documentName: '',
  termsAccepted: false,
}

const errorMessage = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback

function FieldError({ id, message }: { id?: string; message?: string }) {
  if (!message) return null
  return (
    <p
      id={id}
      role="alert"
      className="flex items-start gap-1 text-xs font-medium leading-tight text-red-700"
    >
      <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden />
      <span>{message}</span>
    </p>
  )
}

export default function SellerApplicationForm({
  initialValues,
  onSubmitted,
}: {
  initialValues?: Partial<SellerApplicationFormValues>
  onSubmitted: () => void | Promise<void>
}) {
  const [values, setValues] = useState<SellerApplicationFormValues>({
    ...DEFAULT_VALUES,
    ...initialValues,
    document: null,
    documentName: '',
    termsAccepted: false,
  })
  const [touched, setTouched] = useState<
    Partial<Record<SellerApplicationFormField, boolean>>
  >({})
  const [submitted, setSubmitted] = useState(false)
  const [pending, setPending] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const errors = validateSellerApplicationForm(values)

  const visibleError = (field: SellerApplicationFormField) =>
    submitted || touched[field] ? errors[field] : undefined

  const setValue = (patch: Partial<SellerApplicationFormValues>) => {
    setFormError(null)
    setValues((previous) => ({ ...previous, ...patch }))
  }

  const markTouched = (field: SellerApplicationFormField) => {
    setTouched((previous) => ({ ...previous, [field]: true }))
  }

  const handleDocument = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    if (!isValidSellerDocument(file)) {
      setValue({ document: null, documentName: '' })
      toast.error('Use a PDF, PNG, JPEG or WEBP document of 5MB or less.')
      markTouched('document')
      return
    }

    try {
      setValue({
        document: await readFileAsDataUrl(file),
        documentName: file.name,
      })
    } catch (error) {
      toast.error(errorMessage(error, 'Could not read that document.'))
    } finally {
      markTouched('document')
    }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (pending) return

    setSubmitted(true)
    if (Object.keys(errors).length > 0) return

    setFormError(null)
    setPending(true)

    const payload: SellerApplicationPayload = {
      phone: values.phone.trim(),
      businessName: values.businessName.trim(),
      businessDescription: values.businessDescription.trim(),
      businessAddress: values.businessAddress.trim(),
      nidNumber: values.nidNumber.trim() || null,
      document: values.document ?? '',
      documentName: values.documentName,
      termsAccepted: true,
    }

    try {
      await submitSellerApplication(payload)
      toast.success('Seller application submitted for review.')
      await onSubmitted()
    } catch (error) {
      setFormError(
        errorMessage(
          error,
          'Could not submit your seller application. Please try again.',
        ),
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-5">
      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p>{formError}</p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Business name"
          name="businessName"
          autoComplete="organization"
          placeholder="Your shop or business"
          value={values.businessName}
          onChange={(event) => setValue({ businessName: event.target.value })}
          onBlur={() => markTouched('businessName')}
          error={visibleError('businessName')}
        />

        <Field
          label="Phone number"
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder="e.g. +880 1XXX XXXXXX"
          value={values.phone}
          onChange={(event) => setValue({ phone: event.target.value })}
          onBlur={() => markTouched('phone')}
          error={visibleError('phone')}
        />
      </div>

      <Field
        label="Business address"
        name="businessAddress"
        autoComplete="street-address"
        placeholder="City, area, street"
        value={values.businessAddress}
        onChange={(event) => setValue({ businessAddress: event.target.value })}
        onBlur={() => markTouched('businessAddress')}
        error={visibleError('businessAddress')}
      />

      <div className="space-y-1">
        <label
          htmlFor="seller-business-description"
          className="block text-[13px] font-semibold text-ink-800"
        >
          Business description
        </label>
        <textarea
          id="seller-business-description"
          name="businessDescription"
          rows={4}
          value={values.businessDescription}
          onChange={(event) =>
            setValue({ businessDescription: event.target.value })
          }
          onBlur={() => markTouched('businessDescription')}
          aria-invalid={Boolean(visibleError('businessDescription'))}
          aria-describedby={
            visibleError('businessDescription')
              ? 'seller-business-description-error'
              : undefined
          }
          placeholder="What do you sell and how do you source your items?"
          className={cn(
            'w-full resize-y rounded-xl border border-ink-200 bg-white px-3.5 py-2.5 text-sm text-ink-900 shadow-xs placeholder:text-ink-400 focus-visible:border-primary-700 focus-visible:ring-3 focus-visible:ring-primary-700/15',
            visibleError('businessDescription') && 'border-red-500',
          )}
        />
        <FieldError
          id="seller-business-description-error"
          message={visibleError('businessDescription')}
        />
      </div>

      <Field
        label="NID / verification number"
        name="nidNumber"
        required={false}
        placeholder="Optional if you upload a document"
        value={values.nidNumber}
        onChange={(event) => setValue({ nidNumber: event.target.value })}
        onBlur={() => markTouched('nidNumber')}
        error={visibleError('nidNumber')}
      />

      <div className="space-y-1">
        <span className="block text-[13px] font-semibold text-ink-800">
          NID / verification document
        </span>
        <label
          htmlFor="seller-verification-document"
          className={cn(
            'flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-ink-300 bg-white px-3.5 py-3 transition-colors hover:border-primary-700 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary-700',
            visibleError('document') && 'border-red-500 bg-red-50/50',
          )}
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-700">
            {values.document ? (
              <FileText className="h-4 w-4" aria-hidden />
            ) : (
              <Upload className="h-4 w-4" aria-hidden />
            )}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-ink-900">
              {values.documentName || 'Choose a document'}
            </span>
            <span className="block text-xs text-ink-500">
              {SELLER_DOCUMENT_HINT}
            </span>
          </span>
          <input
            id="seller-verification-document"
            name="document"
            type="file"
            accept={SELLER_DOCUMENT_TYPES.join(',')}
            onChange={handleDocument}
            onBlur={() => markTouched('document')}
            aria-invalid={Boolean(visibleError('document'))}
            className="sr-only"
          />
        </label>
        <FieldError message={visibleError('document')} />
        <p className="text-xs text-ink-500">
          Stored privately and visible to administrators only.
        </p>
      </div>

      <div className="space-y-1">
        <div className="flex items-start gap-2.5 text-sm text-ink-700">
          <input
            type="checkbox"
            name="termsAccepted"
            aria-labelledby="seller-terms-label"
            checked={values.termsAccepted}
            onChange={(event) =>
              setValue({ termsAccepted: event.target.checked })
            }
            onBlur={() => markTouched('termsAccepted')}
            aria-invalid={Boolean(visibleError('termsAccepted'))}
            className="mt-0.5 h-4 w-4 rounded border-ink-300 accent-primary-700"
          />
          <p id="seller-terms-label" className="leading-snug">
            I accept the{' '}
            <Link
              href="/terms"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary-700 underline underline-offset-4"
            >
              Terms &amp; Conditions
            </Link>{' '}
            and confirm the information above is accurate.
          </p>
        </div>
        <FieldError message={visibleError('termsAccepted')} />
      </div>

      <Button
        type="submit"
        disabled={pending}
        className="h-11 w-full rounded-xl bg-primary-700 text-sm font-semibold text-white hover:bg-primary-800"
      >
        {pending ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
        ) : (
          <Send className="h-4 w-4" aria-hidden />
        )}
        {pending ? 'Submitting application…' : 'Submit application'}
      </Button>
    </form>
  )
}
