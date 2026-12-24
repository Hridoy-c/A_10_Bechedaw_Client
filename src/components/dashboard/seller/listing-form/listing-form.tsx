
'use client'

import { useEffect, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { CircleAlertIcon, SaveIcon } from 'lucide-react'

import Field from '@/components/auth/Field'
import ImageUploadField from '@/components/dashboard/seller/image-upload-field'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  NativeSelect,
  NativeSelectOption,
} from '@/components/ui/native-select'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'

import { createListing, updateListing } from '@/lib/actions/listings'
import {
  getActiveCategories,
  type ActiveCategory,
} from '@/lib/api/categories'
import {
  getListing,
  type ListingCondition,
  type ListingPayload,
  type ListingStatus,
} from '@/lib/api/listings'

import { cn } from '@/lib/utils'

import {
  validateListingForm,
  type ListingFormErrors,
  type ListingFormValues,
} from './listing-validation'

const CONDITIONS: {
  value: ListingCondition
  label: string
}[] = [
  { value: 'new', label: 'New' },
  { value: 'like-new', label: 'Like new' },
  { value: 'used', label: 'Used' },
  { value: 'refurbished', label: 'Refurbished' },
]

const EMPTY_VALUES: ListingFormValues = {
  title: '',
  description: '',
  categoryId: '',
  condition: '',
  price: '',
  location: '',
  images: [],
}

const errorMessage = (e: unknown) =>
  e instanceof Error
    ? e.message
    : 'Something went wrong. Please try again.'

function FormError({
  id,
  message,
}: {
  id: string
  message?: string
}) {
  if (!message) return null

  return (
    <p
      id={id}
      role="alert"
      className="mt-1.5 text-xs font-medium text-rose-700"
    >
      {message}
    </p>
  )
}

interface Props {
  mode: 'create' | 'edit'
  listingId?: string
}

export default function ListingForm({
  mode,
  listingId,
}: Props) {
  const router = useRouter()
  const isEdit = mode === 'edit'

  const [values, setValues] =
    useState<ListingFormValues>(EMPTY_VALUES)

  const [categories, setCategories] =
    useState<ActiveCategory[]>([])

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [listingStatus, setListingStatus] = useState<ListingStatus | null>(null)
  const [rejectionReason, setRejectionReason] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function loadForm() {
      setLoading(true)
      setLoadError(null)

      try {
        const categoryResult = await getActiveCategories()

        if (cancelled) return

        const activeCategories = categoryResult.data ?? []
        setCategories(activeCategories)

        if (isEdit && listingId) {
          const listingResult = await getListing(listingId)

          if (cancelled) return

          const listing = listingResult.listing

          setListingStatus(listing.status)
          setRejectionReason(listing.rejectionReason ?? null)
          setValues({
            title: listing.title,
            description: listing.description,
            categoryId: listing.categoryId,
            condition: listing.condition,
            price: String(listing.price),
            location: listing.location,
            images: listing.images,
          })
        }
      } catch (e) {
        if (!cancelled) {
          setLoadError(errorMessage(e))
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadForm()

    return () => {
      cancelled = true
    }
  }, [isEdit, listingId, reloadKey])

  const errors: ListingFormErrors = submitted
    ? validateListingForm(values)
    : {}

  const visibleError = (
    field: keyof ListingFormValues,
  ) => errors[field]

  const setField = <K extends keyof ListingFormValues>(
    field: K,
    value: ListingFormValues[K],
  ) => {
    setValues((current) => ({
      ...current,
      [field]: value,
    }))
  }

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault()
    setSubmitted(true)

    const validationErrors = validateListingForm(values)

    if (Object.keys(validationErrors).length > 0) {
      return
    }

    const payload: ListingPayload = {
      title: values.title.trim(),
      description: values.description.trim(),
      categoryId: values.categoryId,
      condition: values.condition as ListingCondition,
      price: Number(values.price),
      location: values.location.trim(),
      images: values.images,
    }

    setSaving(true)

    try {
      if (isEdit && listingId) {
        const result = await updateListing(listingId, payload)
        const nextStatus = result.listing.status

        if (nextStatus === 'pending' && (listingStatus === 'rejected' || listingStatus === 'approved')) {
          toast.success('Listing submitted for review', {
            description: 'Your changes were saved and the listing is pending admin approval.',
          })
        } else if (nextStatus === 'pending') {
          toast.success('Changes saved', {
            description: 'This listing remains pending admin review.',
          })
        } else {
          toast.success('Listing updated', {
            description: 'Your changes have been saved.',
          })
        }
      } else {
        await createListing(payload)

        toast.success('Listing created', {
          description: 'It is now pending admin review.',
        })
      }

      router.push('/dashboard/seller/listings')
      router.refresh()
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div
        className="space-y-6"
        role="status"
        aria-live="polite"
      >
        <Skeleton className="h-9 w-64" />

        <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-4 rounded-xl border border-ink-100 bg-white p-6">
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>

          <Skeleton className="h-72 rounded-xl" />
        </div>

        <span className="sr-only">
          Loading listing form...
        </span>
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="rounded-xl border border-rose-200 bg-white p-8 text-center">
        <CircleAlertIcon
          className="mx-auto h-8 w-8 text-rose-600"
          aria-hidden
        />

        <h2 className="mt-3 text-lg font-semibold text-ink-900">
          Couldn&apos;t load the form
        </h2>

        <p className="mt-1 text-sm text-ink-500">
          {loadError}
        </p>

        <Button
          type="button"
          onClick={() => setReloadKey((key) => key + 1)}
          className="mt-5"
        >
          Try again
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-secondary-700">
            Seller listings
          </p>

          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink-900">
            {isEdit ? 'Edit listing' : 'Create a listing'}
          </h1>

          <p className="mt-1 text-sm text-ink-500">
            {isEdit
              ? 'Update the details buyers will see for this item.'
              : 'Add an item for sale. New listings are reviewed before going live.'}
          </p>
        </div>

        <Button
          render={<Link href="/dashboard/seller/listings" />}
          variant="outline"
        >
          Back to My Listings
        </Button>
      </header>

      {categories.length === 0 && (
        <div className="rounded-xl border border-secondary-300 bg-secondary-50 px-4 py-3 text-sm text-secondary-700">
          No active categories are available yet. Ask an administrator to add categories before creating a listing.
        </div>
      )}

      {isEdit && listingStatus === 'rejected' && (
        <div
          role="status"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          <p className="font-semibold">This listing was rejected.</p>
          {rejectionReason && (
            <p className="mt-1 whitespace-pre-wrap">
              <span className="font-semibold">Admin reason:</span> {rejectionReason}
            </p>
          )}
          <p className="mt-1">
            Update the details below and save to resubmit it for admin review.
          </p>
        </div>
      )}

      {isEdit && listingStatus === 'approved' && (
        <div className="rounded-xl border border-primary-100 bg-primary-50 px-4 py-3 text-sm text-primary-900">
          This listing is currently approved. Saving changes will send it back to
          pending admin review.
        </div>
      )}

      {isEdit && listingStatus === 'pending' && (
        <div className="rounded-xl border border-ink-200 bg-ink-50 px-4 py-3 text-sm text-ink-700">
          This listing is pending admin review. Saving changes keeps it pending.
        </div>
      )}

      <form
        noValidate
        onSubmit={handleSubmit}
        className="grid gap-6 lg:grid-cols-[1.6fr_1fr]"
      >
        <section className="space-y-5 rounded-xl border border-ink-100 bg-white p-5 shadow-sm sm:p-6">
          <Field
            label="Title"
            value={values.title}
            onChange={(e) => setField('title', e.target.value)}
            placeholder="e.g. Wooden study desk"
            maxLength={120}
            error={visibleError('title')}
          />

          <div className="space-y-1.5">
            <Label htmlFor="listing-description">
              Description
            </Label>

            <Textarea
              id="listing-description"
              value={values.description}
              onChange={(e) =>
                setField('description', e.target.value)
              }
              rows={6}
              maxLength={2000}
              placeholder="Describe the item, its condition, and any important details."
              aria-invalid={Boolean(visibleError('description'))}
              className={cn(
                visibleError('description') && 'border-rose-500',
              )}
            />

            <div className="flex items-center justify-between gap-3">
              <FormError
                id="listing-description-error"
                message={visibleError('description')}
              />

              <span className="ml-auto text-xs text-ink-500">
                {values.description.length}/2000
              </span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="listing-category">
                Category
              </Label>

              <NativeSelect
                id="listing-category"
                value={values.categoryId}
                onChange={(e) =>
                  setField('categoryId', e.target.value)
                }
                disabled={categories.length === 0 || saving}
                aria-invalid={Boolean(visibleError('categoryId'))}
                aria-describedby={
                  visibleError('categoryId')
                    ? 'listing-category-error'
                    : undefined
                }
                className={cn(
                  'w-full',
                  visibleError('categoryId') && 'border-rose-500',
                )}
              >
                <NativeSelectOption value="">
                  Select a category
                </NativeSelectOption>

                {categories.map((category) => (
                  <NativeSelectOption
                    key={category.id}
                    value={category.id}
                  >
                    {category.name}
                  </NativeSelectOption>
                ))}
              </NativeSelect>

              <FormError
                id="listing-category-error"
                message={visibleError('categoryId')}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="listing-condition">
                Condition
              </Label>

              <NativeSelect
                id="listing-condition"
                value={values.condition}
                onChange={(e) =>
                  setField(
                    'condition',
                    e.target.value as ListingCondition,
                  )
                }
                disabled={saving}
                aria-invalid={Boolean(visibleError('condition'))}
                className={cn(
                  'w-full',
                  visibleError('condition') && 'border-rose-500',
                )}
              >
                <NativeSelectOption value="">
                  Select condition
                </NativeSelectOption>

                {CONDITIONS.map((condition) => (
                  <NativeSelectOption
                    key={condition.value}
                    value={condition.value}
                  >
                    {condition.label}
                  </NativeSelectOption>
                ))}
              </NativeSelect>

              <FormError
                id="listing-condition-error"
                message={visibleError('condition')}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Price (৳)"
              type="number"
              min="0.01"
              step="0.01"
              value={values.price}
              onChange={(e) => setField('price', e.target.value)}
              placeholder="0.00"
              error={visibleError('price')}
            />

            <Field
              label="Location"
              value={values.location}
              onChange={(e) => setField('location', e.target.value)}
              placeholder="e.g. Dhaka, Bangladesh"
              maxLength={120}
              error={visibleError('location')}
            />
          </div>
        </section>

        <aside className="space-y-5">
          <div className="rounded-xl border border-ink-100 bg-white p-5 shadow-sm sm:p-6">
            <ImageUploadField
              label="Product images"
              value={values.images}
              onChange={(images) => setField('images', images)}
              error={visibleError('images')}
              hint="The first image is used as the cover. Images are stored when you save."
              disabled={saving}
            />
          </div>

          <div className="rounded-xl border border-primary-100 bg-primary-50 p-5 text-sm text-ink-700">
            <p className="font-semibold text-primary-900">
              Review process
            </p>

            <p className="mt-1.5 leading-relaxed">
              New listings start as pending. An admin reviews them before buyers can see them. Editing an approved or rejected listing sends it back for review.
            </p>
          </div>

          <Button
            type="submit"
            disabled={saving || categories.length === 0}
            className="w-full bg-primary-700 text-white hover:bg-primary-900"
          >
            <SaveIcon className="h-4 w-4" />

            {saving
              ? 'Saving...'
              : isEdit
                ? listingStatus === 'rejected'
                  ? 'Resubmit for review'
                  : listingStatus === 'approved'
                    ? 'Save & send for review'
                    : 'Save changes'
                : 'Create listing'}
          </Button>
        </aside>
      </form>
    </div>
  )
}
