'use client'

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import {
  CameraIcon,
  CircleAlertIcon,
  Loader2Icon,
  SaveIcon,
  Trash2Icon,
} from 'lucide-react'

import Field from '@/components/auth/Field'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import {
  getMyProfile,
  updateMyProfile,
  updateMyProfileImage,
  type ProfileUser,
} from '@/lib/api/profile'
import { cn } from '@/lib/utils'

import ChangePasswordCard from './change-password-card'
import { validateBuyerProfile, type BuyerProfileValues } from './profile-validation'

const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp']

const EMPTY_VALUES: BuyerProfileValues = { name: '', phone: '', address: '', city: '' }

const errorMessage = (e: unknown) =>
  e instanceof Error ? e.message : 'Something went wrong. Please try again.'

const toValues = (user: ProfileUser): BuyerProfileValues => ({
  name: user.name ?? '',
  phone: user.phone ?? '',
  address: user.address ?? '',
  city: user.city ?? '',
})

const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'B'

const formatDate = (value: string | null) =>
  value
    ? new Date(value).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : '—'

function readAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Could not read the image.'))
    reader.readAsDataURL(file)
  })
}

function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-3 text-sm">
      <dt className="text-ink-500">{label}</dt>
      <dd className="font-medium text-ink-900">{children}</dd>
    </div>
  )
}

export default function BuyerProfileSettings() {
  const router = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)

  const [profile, setProfile] = useState<ProfileUser | null>(null)
  const [values, setValues] = useState<BuyerProfileValues>(EMPTY_VALUES)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const [submitted, setSubmitted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [imageBusy, setImageBusy] = useState(false)

  useEffect(() => {
    let cancelled = false

    queueMicrotask(() => {
      if (cancelled) return

      setLoading(true)
      setLoadError(null)

      getMyProfile()
        .then(({ user }) => {
          if (cancelled) return
          setProfile(user)
          setValues(toValues(user))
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

  const errors = submitted ? validateBuyerProfile(values) : {}

  const setField = (field: keyof BuyerProfileValues, value: string) =>
    setValues((current) => ({ ...current, [field]: value }))

  const dirty =
    profile !== null &&
    (Object.keys(values) as (keyof BuyerProfileValues)[]).some(
      (key) => values[key].trim() !== toValues(profile)[key],
    )

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)

    if (Object.keys(validateBuyerProfile(values)).length > 0) return

    setSaving(true)
    try {
      const { user } = await updateMyProfile({
        name: values.name.trim(),
        phone: values.phone.trim() || null,
        address: values.address.trim() || null,
        city: values.city.trim() || null,
      })
      setProfile(user)
      setValues(toValues(user))
      setSubmitted(false)
      toast.success('Profile updated', { description: 'Your changes have been saved.' })
      router.refresh()
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setSaving(false)
    }
  }

  const handleImageChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    if (!IMAGE_TYPES.includes(file.type)) {
      toast.error('Only PNG, JPEG or WEBP images are allowed.')
      return
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error('Image must be 5MB or smaller.')
      return
    }

    setImageBusy(true)
    try {
      const { user } = await updateMyProfileImage(await readAsDataUrl(file))
      setProfile((current) => (current ? { ...current, image: user.image } : user))
      toast.success('Profile image updated')
      router.refresh()
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setImageBusy(false)
    }
  }

  const handleRemoveImage = async () => {
    setImageBusy(true)
    try {
      const { user } = await updateMyProfileImage(null)
      setProfile((current) => (current ? { ...current, image: user.image } : user))
      toast.success('Profile image removed')
      router.refresh()
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setImageBusy(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6" role="status" aria-live="polite">
        <Skeleton className="h-9 w-64" />
        <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-6">
            <Skeleton className="h-96 rounded-xl" />
            <Skeleton className="h-72 rounded-xl" />
          </div>
          <Skeleton className="h-56 rounded-xl" />
        </div>
        <span className="sr-only">Loading profile...</span>
      </div>
    )
  }

  if (loadError || !profile) {
    return (
      <div className="rounded-xl border border-rose-200 bg-white p-8 text-center">
        <CircleAlertIcon className="mx-auto h-8 w-8 text-rose-600" aria-hidden />
        <h2 className="mt-3 text-lg font-semibold text-ink-900">Couldn&apos;t load your profile</h2>
        <p className="mt-1 text-sm text-ink-500">{loadError ?? 'Profile not found.'}</p>
        <Button type="button" onClick={() => setReloadKey((key) => key + 1)} className="mt-5">
          Try again
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold text-secondary-700">Buyer settings</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink-900">Profile Settings</h1>
        <p className="mt-1 text-sm text-ink-500">
          Keep your contact and delivery details up to date for faster orders.
        </p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          {/* Profile information */}
          <section className="rounded-xl border border-ink-100 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-base font-semibold text-ink-900">Profile information</h2>

            <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="relative">
                <Avatar className="h-24 w-24 border border-ink-100">
                  {profile.image && <AvatarImage src={profile.image} alt={profile.name} />}
                  <AvatarFallback className="bg-primary-50 text-xl font-semibold text-primary-900">
                    {initials(profile.name)}
                  </AvatarFallback>
                </Avatar>
                {imageBusy && (
                  <div className="absolute inset-0 flex items-center justify-center rounded-full bg-white/70">
                    <Loader2Icon className="h-5 w-5 animate-spin text-primary-700" aria-hidden />
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={imageBusy || saving}
                    onClick={() => fileRef.current?.click()}
                  >
                    <CameraIcon className="h-4 w-4" aria-hidden />
                    {profile.image ? 'Change photo' : 'Upload photo'}
                  </Button>
                  {profile.image && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={imageBusy || saving}
                      onClick={handleRemoveImage}
                      className="text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                    >
                      <Trash2Icon className="h-4 w-4" aria-hidden />
                      Remove
                    </Button>
                  )}
                </div>
                <p className="text-xs text-ink-500">PNG, JPEG or WEBP up to 5MB.</p>
                <input
                  ref={fileRef}
                  type="file"
                  accept={IMAGE_TYPES.join(',')}
                  onChange={handleImageChange}
                  className="hidden"
                />
              </div>
            </div>

            <form noValidate onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Full name"
                  value={values.name}
                  onChange={(e) => setField('name', e.target.value)}
                  maxLength={80}
                  error={errors.name}
                  disabled={saving}
                />

                <div className="space-y-1.5">
                  <Label htmlFor="buyer-email" className="text-sm font-semibold text-ink-800">
                    Email
                  </Label>
                  <div
                    id="buyer-email"
                    className="flex h-11 items-center truncate rounded-xl border border-ink-200 bg-ink-50 px-3.5 text-sm text-ink-600"
                  >
                    {profile.email || '—'}
                  </div>
                  <p className="text-xs text-ink-500">Email is read-only here.</p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Phone number"
                  type="tel"
                  value={values.phone}
                  onChange={(e) => setField('phone', e.target.value)}
                  maxLength={30}
                  required={false}
                  placeholder="+880 1XXX-XXXXXX"
                  error={errors.phone}
                  disabled={saving}
                />
                <Field
                  label="City"
                  value={values.city}
                  onChange={(e) => setField('city', e.target.value)}
                  maxLength={80}
                  required={false}
                  placeholder="e.g. Dhaka"
                  error={errors.city}
                  disabled={saving}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="buyer-address" className="text-sm font-semibold text-ink-800">
                  Full address
                  <span className="ml-1.5 text-xs font-normal text-ink-500">(optional)</span>
                </Label>
                <Textarea
                  id="buyer-address"
                  value={values.address}
                  onChange={(e) => setField('address', e.target.value)}
                  rows={3}
                  maxLength={200}
                  placeholder="House, road, area"
                  disabled={saving}
                  aria-invalid={Boolean(errors.address)}
                  className={cn(errors.address && 'border-rose-500')}
                />
                {errors.address ? (
                  <p role="alert" className="text-xs font-medium text-rose-700">
                    {errors.address}
                  </p>
                ) : (
                  <p className="text-xs text-ink-500">{values.address.length}/200</p>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  disabled={!dirty || saving}
                  onClick={() => {
                    setValues(toValues(profile))
                    setSubmitted(false)
                  }}
                >
                  Reset
                </Button>
                <Button
                  type="submit"
                  disabled={!dirty || saving}
                  className="bg-primary-700 text-white hover:bg-primary-900"
                >
                  {saving ? (
                    <Loader2Icon className="h-4 w-4 animate-spin" aria-hidden />
                  ) : (
                    <SaveIcon className="h-4 w-4" aria-hidden />
                  )}
                  {saving ? 'Saving...' : 'Save changes'}
                </Button>
              </div>
            </form>
          </section>

          <ChangePasswordCard />
        </div>

        {/* Account information */}
        <aside className="rounded-xl border border-ink-100 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-base font-semibold text-ink-900">Account information</h2>
          <dl className="mt-2 divide-y divide-ink-100">
            <InfoRow label="Role">
              <span className="rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-semibold text-primary-900">
                {profile.role === 'user' ? 'Buyer' : profile.role}
              </span>
            </InfoRow>
            <InfoRow label="Account status">
              <span
                className={cn(
                  'rounded-full px-2.5 py-0.5 text-xs font-semibold',
                  profile.banned ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700',
                )}
              >
                {profile.banned ? 'Banned' : 'Active'}
              </span>
            </InfoRow>
            <InfoRow label="Joined">{formatDate(profile.createdAt)}</InfoRow>
          </dl>

          <p className="mt-4 rounded-lg bg-primary-50 p-3 text-xs leading-relaxed text-ink-700">
            Your role and account status are managed by Bechedaw and can&apos;t be changed here.
          </p>
        </aside>
      </div>
    </div>
  )
}