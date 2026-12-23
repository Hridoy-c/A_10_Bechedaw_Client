import type { SellerApplicationState } from '@/lib/api/seller-application'

export type SellerApplicationScreen =
  | 'approved'
  | 'blocked'
  | 'pending'
  | 'form'

/**
 * The application-status endpoint synthesizes a placeholder record from the
 * user document when a seller signup succeeded but the application POST failed.
 * Its id equals the seller id, unlike a stored sellerApplications document.
 */
export function isIncompletePendingSignup(
  state: SellerApplicationState | null,
) {
  const application = state?.application
  return (
    state?.status === 'pending' &&
    Boolean(application) &&
    application?.id === application?.sellerId
  )
}

/** Resolves which screen the /become-seller page should show. */
export function getSellerApplicationScreen(
  state: SellerApplicationState | null,
): SellerApplicationScreen {
  const status = state?.status ?? 'none'

  if (status === 'approved') return 'approved'
  if (status === 'suspended' || status === 'banned') return 'blocked'
  if (status === 'pending' && !isIncompletePendingSignup(state)) {
    return 'pending'
  }
  return 'form'
}
