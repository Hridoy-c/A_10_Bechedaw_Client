export type SellerStatus = 'pending' | 'approved' | 'rejected'
// What the admin sees: suspended / banned override the application status.
export type SellerDisplayStatus = SellerStatus | 'suspended' | 'banned'
export type SellerAction =
  | 'approve'
  | 'reject'
  | 'suspend'
  | 'reactivate'
  | 'unsuspend'
  | 'ban'
  | 'unban'
  | 'reconsider'

export type SellerDocument = {
  name: string
  format: string | null
  bytes: number
  uploadedAt: string | null
  downloadUrl?: string
}

/* ----------------------------- API response shapes ----------------------------- */

export interface SellerDto {
  id: string
  name: string
  email: string
  image: string | null
  phone: string | null
  address: string | null
  businessName: string | null
  businessDescription: string | null
  nidNumber: string | null
  documents: SellerDocument[]
  sellerStatus: SellerStatus
  banned: boolean
  suspended: boolean
  rejectionReason: string | null
  appliedAt: string | null
  createdAt: string | null
}

export interface SellerListing {
  id: string
  title: string
  price: number
  status: string
  createdAt: string | null
}

export interface SellerSale {
  id: string
  title: string
  total: number
  status: string
  createdAt: string | null
}

export interface SellerDetailsDto {
  listingsCount: number
  listings: SellerListing[]
  salesCount: number
  revenue: number
  sales: SellerSale[]
}

export interface SellerApplicationDto {
  id: string
  sellerId: string
  applicant: {
    name: string
    email: string
    phone: string | null
    image: string | null
  }
  businessName: string | null
  businessDescription: string | null
  nidNumber: string | null
  address: string | null
  nidOrDocument: SellerDocument[]
  documents: SellerDocument[]
  status: SellerDisplayStatus
  rejectionReason: string | null
  reviewedBy: string | null
  reviewedAt: string | null
  appliedAt: string | null
  createdAt: string | null
}

/* ------------------------------- UI shapes ------------------------------- */

export interface Seller {
  id: string
  name: string
  email: string
  image: string | null
  phone: string | null
  address: string | null
  businessName: string | null
  businessDescription: string | null
  nidNumber: string | null
  documents: SellerDocument[]
  status: SellerDisplayStatus
  rejectionReason: string | null
  appliedAt: string // ISO
  createdAt: string // ISO
}

export interface SellerDetails {
  listingsCount: number
  listings: SellerListing[]
  salesCount: number
  revenue: number
  sales: SellerSale[]
}

// Filter values double as their display labels so shadcn <Select> shows
// readable text on both the Radix and Base UI versions.
export const STATUS_OPTIONS = ['All', 'Pending', 'Approved', 'Rejected', 'Suspended', 'Banned'] as const

export interface SellerFilters {
  status: (typeof STATUS_OPTIONS)[number]
  joinedFrom: string // yyyy-mm-dd or ''
  joinedTo: string // yyyy-mm-dd or ''
}

export const DEFAULT_FILTERS: SellerFilters = {
  status: 'All',
  joinedFrom: '',
  joinedTo: '',
}

export interface SellerActionHandlers {
  onViewDetails: (seller: Seller) => void
  onReview: (seller: Seller) => void
  onApprove: (seller: Seller) => void
  onReject: (seller: Seller) => void
  onViewListings: (seller: Seller) => void
  onViewSales: (seller: Seller) => void
  onSuspend: (seller: Seller) => void
  onBan: (seller: Seller) => void
  onReactivate: (seller: Seller) => void
  onReconsider: (seller: Seller) => void
}
