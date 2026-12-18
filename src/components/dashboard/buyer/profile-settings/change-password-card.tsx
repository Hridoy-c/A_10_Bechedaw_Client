'use client'

import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Loader2Icon, LockKeyholeIcon } from 'lucide-react'

import Field from '@/components/auth/Field'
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
import { Button } from '@/components/ui/button'
import { authClient } from '@/lib/auth-client'

import { validatePasswordForm, type PasswordValues } from './profile-validation'

const EMPTY: PasswordValues = { current: '', next: '', confirm: '' }

export default function ChangePasswordCard() {
  const [values, setValues] = useState<PasswordValues>(EMPTY)
  const [submitted, setSubmitted] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  const errors = submitted ? validatePasswordForm(values) : {}

  const setField = (field: keyof PasswordValues, value: string) =>
    setValues((current) => ({ ...current, [field]: value }))

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)
    if (Object.keys(validatePasswordForm(values)).length === 0) setConfirmOpen(true)
  }

  const handleChangePassword = async () => {
    setSaving(true)
    try {
      const { error } = await authClient.changePassword({
        currentPassword: values.current,
        newPassword: values.next,
        revokeOtherSessions: true,
      })

      if (error) {
        toast.error(error.message || 'Could not change your password.')
        return
      }

      toast.success('Password changed', {
        description: 'Your other devices have been signed out.',
      })
      setValues(EMPTY)
      setSubmitted(false)
    } catch {
      toast.error('Something went wrong. Please try again.')
    } finally {
      setSaving(false)
      setConfirmOpen(false)
    }
  }

  return (
    <section className="rounded-xl border border-ink-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
          <LockKeyholeIcon className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <h2 className="text-base font-semibold text-ink-900">Change password</h2>
          <p className="mt-0.5 text-sm text-ink-500">
            Use a strong password that you don&apos;t use on other sites.
          </p>
        </div>
      </div>

      <form noValidate onSubmit={handleSubmit} className="mt-5 space-y-4">
        <Field
          label="Current password"
          type="password"
          autoComplete="current-password"
          value={values.current}
          onChange={(e) => setField('current', e.target.value)}
          error={errors.current}
          disabled={saving}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="New password"
            type="password"
            autoComplete="new-password"
            value={values.next}
            onChange={(e) => setField('next', e.target.value)}
            error={errors.next}
            hint="At least 8 characters with upper, lower case and a number."
            disabled={saving}
          />
          <Field
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            value={values.confirm}
            onChange={(e) => setField('confirm', e.target.value)}
            error={errors.confirm}
            disabled={saving}
          />
        </div>

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={saving}
            className="bg-primary-700 text-white hover:bg-primary-900"
          >
            Update password
          </Button>
        </div>
      </form>

      <AlertDialog
        open={confirmOpen}
        onOpenChange={(open) => !saving && setConfirmOpen(open)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Change your password?</AlertDialogTitle>
            <AlertDialogDescription>
              You will stay signed in on this device. Every other device will be signed out.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={saving}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={saving}
              onClick={(event) => {
                event.preventDefault()
                void handleChangePassword()
              }}
              className="bg-primary-700 text-white hover:bg-primary-900"
            >
              {saving && <Loader2Icon className="h-4 w-4 animate-spin" aria-hidden />}
              Yes, change password
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}