export const NEWSLETTER_NOTICE =
  'Newsletter delivery is not connected yet, so nothing was stored or sent.'

export function isValidNewsletterEmail(value: string): boolean {
  const email = value.trim()
  if (!email || email.length > 254 || /\s/.test(email)) return false
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
}

export function newsletterFeedback(value: string): {
  ok: boolean
  message: string
} {
  if (!value.trim()) {
    return { ok: false, message: 'Please enter your email address.' }
  }
  if (!isValidNewsletterEmail(value)) {
    return { ok: false, message: 'Please enter a valid email address.' }
  }
  return {
    ok: true,
    message: `Thanks! Your email looks valid. ${NEWSLETTER_NOTICE}`,
  }
}
