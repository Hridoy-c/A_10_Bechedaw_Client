'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Camera, Eye, EyeOff, Loader2, Trash2 } from 'lucide-react'

import { authClient } from '@/lib/auth-client'
import {
  getMyProfile,
  updateMyProfile,
  updateMyProfileImage,
  type ProfileUser,
} from '@/lib/api/profile'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'

const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp']

const errorMessage = (error: unknown, fallback: string) =>
  error instanceof Error && error.message ? error.message : fallback

const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'A'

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

type ProfileErrors = { name?: string; phone?: string }
type PasswordErrors = { current?: string; next?: string; confirm?: string }

function PasswordField({
  id,
  label,
  value,
  onChange,
  error,
  autoComplete,
  disabled,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  error?: string
  autoComplete: string
  disabled?: boolean
}) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          className="pr-10"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted-foreground hover:text-foreground"
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  )
}

export default function ProfileSettings() {
  const fileRef = useRef<HTMLInputElement>(null)

 const [profile, setProfile] = useState<ProfileUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [profileErrors, setProfileErrors] = useState<ProfileErrors>({})
  const [savingProfile, setSavingProfile] = useState(false)
  const [imageBusy, setImageBusy] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordErrors, setPasswordErrors] = useState<PasswordErrors>({})
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [changingPassword, setChangingPassword] = useState(false)

const applyProfile = (user: ProfileUser) => {
  setProfile(user)
  setName(user.name)
  setPhone(user.phone ?? '')
}

  const load = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const { user } = await getMyProfile()
      applyProfile(user)
    } catch (error) {
      setLoadError(errorMessage(error, 'Could not load your profile.'))
    } finally {
      setLoading(false)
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

  /* ----------------------------- profile info ----------------------------- */

  const profileChanged =
    profile !== null && (name.trim() !== profile.name || phone.trim() !== (profile.phone ?? ''))

  function validateProfile() {
    const errors: ProfileErrors = {}
    const trimmedName = name.trim()
    const trimmedPhone = phone.trim()

    if (trimmedName.length < 2) errors.name = 'Full name must be at least 2 characters.'
    else if (trimmedName.length > 80) errors.name = 'Full name must be at most 80 characters.'

    if (trimmedPhone && !/^\+?[0-9\s-]{7,20}$/.test(trimmedPhone)) {
      errors.phone = 'Enter a valid phone number (7–20 digits).'
    }

    setProfileErrors(errors)
    return Object.keys(errors).length === 0
  }

  async function handleSaveProfile(event: React.FormEvent) {
    event.preventDefault()
    if (!validateProfile()) return

    setSavingProfile(true)
    try {
      const { user } = await updateMyProfile({
        name: name.trim(),
        phone: phone.trim() || null,
      })
      applyProfile(user)
      toast.success('Profile updated successfully.')
    } catch (error) {
      toast.error(errorMessage(error, 'Could not update your profile.'))
    } finally {
      setSavingProfile(false)
    }
  }

  /* ------------------------------ profile image ---------------------------- */

  async function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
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
      const dataUrl = await readAsDataUrl(file)
      const { user } = await updateMyProfileImage(dataUrl)
      setProfile(user)
      toast.success('Profile image updated.')
    } catch (error) {
      toast.error(errorMessage(error, 'Could not upload the image.'))
    } finally {
      setImageBusy(false)
    }
  }

  async function handleRemoveImage() {
    setImageBusy(true)
    try {
      const { user } = await updateMyProfileImage(null)
      setProfile(user)
      toast.success('Profile image removed.')
    } catch (error) {
      toast.error(errorMessage(error, 'Could not remove the image.'))
    } finally {
      setImageBusy(false)
    }
  }

  /* ------------------------------- password -------------------------------- */

  function validatePassword() {
    const errors: PasswordErrors = {}

    if (!currentPassword) errors.current = 'Current password is required.'

    if (newPassword.length < 8) errors.next = 'New password must be at least 8 characters.'
    else if (newPassword.length > 128) errors.next = 'New password is too long.'
    else if (!/[a-z]/.test(newPassword) || !/[A-Z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      errors.next = 'Use uppercase, lowercase and a number.'
    } else if (newPassword === currentPassword) {
      errors.next = 'New password must be different from the current one.'
    }

    if (!confirmPassword) errors.confirm = 'Please confirm your new password.'
    else if (confirmPassword !== newPassword) errors.confirm = 'Passwords do not match.'

    setPasswordErrors(errors)
    return Object.keys(errors).length === 0
  }

  function handlePasswordSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (validatePassword()) setConfirmOpen(true)
  }

  async function handleChangePassword() {
    setChangingPassword(true)
    try {
      const { error } = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      })

      if (error) {
        toast.error(error.message || 'Could not change your password.')
        return
      }

      toast.success('Password changed. Other devices were signed out.')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setPasswordErrors({})
    } catch (error) {
      toast.error(errorMessage(error, 'Could not change your password.'))
    } finally {
      setChangingPassword(false)
      setConfirmOpen(false)
    }
  }

  /* --------------------------------- render -------------------------------- */

  if (loading) {
    return (
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Skeleton className="h-80 w-full rounded-xl" />
          <Skeleton className="h-72 w-full rounded-xl" />
        </div>
        <Skeleton className="h-56 w-full rounded-xl" />
      </div>
    )
  }

  if (loadError || !profile) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
          <p className="text-sm text-destructive">{loadError || 'Profile not found.'}</p>
          <Button variant="outline" onClick={() => void load()}>
            Try again
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Profile Settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage your personal information and account security.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Profile information */}
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>Update your photo and personal details.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                <div className="relative">
                  <Avatar className="size-24 border">
                    {profile.image && <AvatarImage src={profile.image} alt={profile.name} />}
                    <AvatarFallback className="text-xl">{initials(profile.name)}</AvatarFallback>
                  </Avatar>
                  {imageBusy && (
                    <div className="absolute inset-0 flex items-center justify-center rounded-full bg-background/70">
                      <Loader2 className="size-5 animate-spin" />
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={imageBusy}
                      onClick={() => fileRef.current?.click()}
                    >
                      <Camera className="mr-2 size-4" />
                      {profile.image ? 'Change photo' : 'Upload photo'}
                    </Button>
                    {profile.image && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={imageBusy}
                        onClick={handleRemoveImage}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="mr-2 size-4" />
                        Remove
                      </Button>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">PNG, JPEG or WEBP. Max 5MB.</p>
                  <input
                    ref={fileRef}
                    type="file"
                    accept={IMAGE_TYPES.join(',')}
                    className="hidden"
                    onChange={handleImageChange}
                  />
                </div>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-4" noValidate>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full name</Label>
                    <Input
                      id="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      disabled={savingProfile}
                      aria-invalid={Boolean(profileErrors.name)}
                    />
                    {profileErrors.name && (
                      <p className="text-sm text-destructive">{profileErrors.name}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+8801XXXXXXXXX"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      disabled={savingProfile}
                      aria-invalid={Boolean(profileErrors.phone)}
                    />
                    {profileErrors.phone && (
                      <p className="text-sm text-destructive">{profileErrors.phone}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" value={profile.email} readOnly disabled />
                  <p className="text-xs text-muted-foreground">Email cannot be changed here.</p>
                </div>

                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={!profileChanged || savingProfile}
                    onClick={() => {
                      setName(profile.name)
                      setPhone(profile.phone ?? '')
                      setProfileErrors({})
                    }}
                  >
                    Reset
                  </Button>
                  <Button type="submit" disabled={!profileChanged || savingProfile}>
                    {savingProfile && <Loader2 className="mr-2 size-4 animate-spin" />}
                    Save changes
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Change password */}
          <Card>
            <CardHeader>
              <CardTitle>Change Password</CardTitle>
              <CardDescription>
                Use a strong password you don&apos;t use anywhere else.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handlePasswordSubmit} className="space-y-4" noValidate>
                <PasswordField
                  id="current-password"
                  label="Current password"
                  value={currentPassword}
                  onChange={setCurrentPassword}
                  error={passwordErrors.current}
                  autoComplete="current-password"
                  disabled={changingPassword}
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <PasswordField
                    id="new-password"
                    label="New password"
                    value={newPassword}
                    onChange={setNewPassword}
                    error={passwordErrors.next}
                    autoComplete="new-password"
                    disabled={changingPassword}
                  />
                  <PasswordField
                    id="confirm-password"
                    label="Confirm password"
                    value={confirmPassword}
                    onChange={setConfirmPassword}
                    error={passwordErrors.confirm}
                    autoComplete="new-password"
                    disabled={changingPassword}
                  />
                </div>
                <div className="flex justify-end">
                  <Button type="submit" disabled={changingPassword}>
                    {changingPassword && <Loader2 className="mr-2 size-4 animate-spin" />}
                    Update password
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Account information */}
        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Account Information</CardTitle>
            <CardDescription>Read-only account details.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Role</span>
              <Badge>{profile.role === 'admin' ? 'Admin' : profile.role}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Account status</span>
              <Badge variant={profile.banned ? 'destructive' : 'secondary'}>
                {profile.banned ? 'Banned' : 'Active'}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Joined</span>
              <span className="font-medium">{formatDate(profile.createdAt)}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Confirm password change */}
      <AlertDialog open={confirmOpen} onOpenChange={(open) => !changingPassword && setConfirmOpen(open)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Change your password?</AlertDialogTitle>
            <AlertDialogDescription>
              You will stay signed in on this device, but all your other devices will be signed
              out.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={changingPassword}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={changingPassword}
              onClick={(e) => {
                e.preventDefault()
                void handleChangePassword()
              }}
            >
              {changingPassword && <Loader2 className="mr-2 size-4 animate-spin" />}
              Yes, change password
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}