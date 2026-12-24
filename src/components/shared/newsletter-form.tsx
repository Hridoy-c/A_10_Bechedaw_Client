'use client'

import { useState, type FormEvent } from 'react'
import { Mail } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { newsletterFeedback } from '@/lib/newsletter'
import { cn } from '@/lib/utils'

export default function NewsletterForm() {
  const [email, setEmail] = useState('')
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const result = newsletterFeedback(email)
    setFeedback(result)
    if (result.ok) setEmail('')
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-2.5">
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <div className="relative flex-1">
          <label htmlFor="newsletter-email" className="sr-only">
            Email address
          </label>
          <Mail
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400"
            aria-hidden="true"
          />
          <Input
            id="newsletter-email"
            type="email"
            name="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              if (feedback) setFeedback(null)
            }}
            placeholder="you@example.com"
            aria-invalid={feedback ? !feedback.ok : undefined}
            aria-describedby={feedback ? 'newsletter-feedback' : 'newsletter-help'}
            disabled={false}
            className="h-11 w-full border-ink-700 bg-ink-800 pl-9 text-sm text-white placeholder:text-ink-400 focus-visible:border-secondary-300 focus-visible:ring-secondary-300/30"
          />
        </div>
        <Button
          type="submit"
          className="h-11 shrink-0 rounded-xl bg-secondary-400 px-5 text-sm font-semibold text-ink-900 hover:bg-secondary-300"
        >
          Subscribe
        </Button>
      </div>

      {feedback ? (
        <p
          id="newsletter-feedback"
          role={feedback.ok ? 'status' : 'alert'}
          aria-live="polite"
          className={cn(
            'text-xs leading-relaxed',
            feedback.ok ? 'text-secondary-200' : 'text-rose-300',
          )}
        >
          {feedback.message}
        </p>
      ) : (
        <p id="newsletter-help" className="text-xs leading-relaxed text-ink-400">
          This is a UI-only newsletter form. Signup storage and email delivery
          are not enabled yet.
        </p>
      )}
    </form>
  )
}
