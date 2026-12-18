'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { CircleAlertIcon, SaveIcon } from 'lucide-react'

import Field from '@/components/auth/Field'
import ImageUploadField from '@/components/dashboard/seller/image-upload-field'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { updateProfile } from '@/lib/actions/profile'
import { getMyProfile } from '@/lib/api/profile'
import { cn } from '@/lib/utils'

import { validateProfileForm, type ProfileFormErrors, type ProfileFormValues } from './profile-validation'

const EMPTY_VALUES: ProfileFormValues = {
  name: '',
  phone: '',
  address: '',
  businessName: '',
  businessDescription: '',
  image: [],
}

const errorMessage = (e: unknown) =>
  e instanceof Error ? e.message : 'Something went wrong. Please try again.'

export default function ProfileForm() {
  const router = useRouter()

  const [values, setValues] = useState<ProfileFormValues>(EMPTY_VALUES)
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    queueMicrotask(() => {
      if (cancelled) return

      setLoading(true)
      setLoadError(null)

      getMyProfile()
        .then(({ user }) => {
          if (cancelled) return
          setEmail(user.email ?? '')
          setValues({
            name: user.name ?? '',
            phone: user.phone ?? '',
            address: user.address ?? '',
            businessName: user.businessName ?? '',
            businessDescription: user.businessDescription ?? '',
            image: user.image ? [user.image] : [],
          })
        })
        .catch((e: unknown) => {
          if (!cancelled) setLoadError(errorMessage(e))
        })
        .finally(() => {
          if (!cancelled) setLoading(false)
        })
    })

    return () => {
      cancelled = true
    }
  }, [reloadKey])

  const errors: ProfileFormErrors = submitted ? validateProfileForm(values) : {}

  const setField = <K extends keyof ProfileFormValues>(field: K, value: ProfileFormValues[K]) => {
    setValues((current) => ({ ...current, [field]: value }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)

    if (Object.keys(validateProfileForm(values)).length > 0) return

    setSaving(true)
    try {
      await updateProfile({
        name: values.name.trim(),
        image: values.image[0] ?? null,
        phone: values.phone.trim() || null,
        address: values.address.trim() || null,
        businessName: values.businessName.trim() || null,
        businessDescription: values.businessDescription.trim() || null,
      })
      toast.success('Profile updated', { description: 'Your seller profile has been saved.' })
      router.refresh()
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6" role="status" aria-live="polite">
        <Skeleton className="h-9 w-64" />
        <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-4 rounded-xl border border-ink-100 bg-white p-6">
            {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-16 w-full" />)}
          </div>
          <Skeleton className="h-72 rounded-xl" />
        </div>
        <span className="sr-only">Loading profile...</span>
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="rounded-xl border border-rose-200 bg-white p-8 text-center">
        <CircleAlertIcon className="mx-auto h-8 w-8 text-rose-600" aria-hidden />
        <h2 className="mt-3 text-lg font-semibold text-ink-900">Couldn&apos;t load your profile</h2>
        <p className="mt-1 text-sm text-ink-500">{loadError}</p>
        <Button type="button" onClick={() => setReloadKey((key) => key + 1)} className="mt-5">
          Try again
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold text-secondary-700">Seller settings</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink-900">Profile Settings</h1>
        <p className="mt-1 text-sm text-ink-500">
          Keep your contact and business details up to date for buyers and orders.
        </p>
      </header>

      <form noValidate onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <section className="space-y-5 rounded-xl border border-ink-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Name"
              value={values.name}
              onChange={(e) => setField('name', e.target.value)}
              maxLength={80}
              error={errors.name}
            />

            <div className="space-y-1.5">
              <Label htmlFor="profile-email" className="text-sm font-semibold text-ink-800">
                Email
              </Label>
              <div
                id="profile-email"
                className="flex h-11 items-center rounded-xl border border-ink-200 bg-ink-50 px-3.5 text-sm text-ink-600"
              >
                {email || '—'}
              </div>
              <p className="text-xs text-ink-500">Email is read-only here.</p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Phone number"
              value={values.phone}
              onChange={(e) => setField('phone', e.target.value)}
              maxLength={30}
              required={false}
              placeholder="+880 1XXX-XXXXXX"
              error={errors.phone}
            />
            <Field
              label="Address"
              value={values.address}
              onChange={(e) => setField('address', e.target.value)}
              maxLength={200}
              required={false}
              placeholder="City, area, street"
              error={errors.address}
            />
          </div>

          <Field
            label="Business name"
            value={values.businessName}
            onChange={(e) => setField('businessName', e.target.value)}
            maxLength={120}
            required={false}
            placeholder="Your shop or brand name"
            error={errors.businessName}
          />

          <div className="space-y-1.5">
            <Label htmlFor="profile-business-description">Business description</Label>
            <Textarea
              id="profile-business-description"
              value={values.businessDescription}
              onChange={(e) => setField('businessDescription', e.target.value)}
              rows={6}
              maxLength={1000}
              placeholder="Tell buyers what you specialize in."
              aria-invalid={Boolean(errors.businessDescription)}
              className={cn(errors.businessDescription && 'border-rose-500')}
            />
            {errors.businessDescription ? (
              <p role="alert" className="text-xs font-medium text-rose-700">
                {errors.businessDescription}
              </p>
            ) : (
              <p className="text-xs text-ink-500">{values.businessDescription.length}/1000</p>
            )}
          </div>
        </section>

        <aside className="space-y-5">
          <div className="rounded-xl border border-ink-100 bg-white p-5 shadow-sm sm:p-6">
            <ImageUploadField
              label="Profile image"
              value={values.image}
              onChange={(image) => setField('image', image)}
              max={1}
              multiple={false}
              error={errors.image}
              hint="A square image works best. PNG, JPEG, WEBP or GIF up to 5MB."
              disabled={saving}
            />
          </div>

          <div className="rounded-xl border border-primary-100 bg-primary-50 p-5 text-sm text-ink-700">
            <p className="font-semibold text-primary-900">Protected fields</p>
            <p className="mt-1.5 leading-relaxed">
              Your role, seller approval, and email cannot be changed from this page.
            </p>
          </div>

          <Button
            type="submit"
            disabled={saving}
            className="w-full bg-primary-700 text-white hover:bg-primary-900"
          >
            <SaveIcon className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save profile'}
          </Button>
        </aside>
      </form>
    </div>
  )
}
