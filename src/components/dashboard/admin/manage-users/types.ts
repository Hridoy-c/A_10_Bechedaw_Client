export type UserRole = 'user' | 'seller' | 'admin'
export type SellerStatus = 'pending' | 'approved' | 'rejected'

export interface UserOrder {
  id: string
  title: string
  total: number
  status: string
  createdAt: string
}

export interface AdminUser {
  id: string
  name: string
  email: string
  phone: string | null
  image: string | null
  address: string | null
  role: UserRole
  sellerStatus: SellerStatus | null
  banned: boolean
  createdAt: string // ISO string
  orders: UserOrder[]
}

// Filter values double as their display labels so shadcn <Select> shows
// readable text on both the Radix and Base UI versions.
export interface UserFilters {
  role: 'All' | 'User' | 'Seller' | 'Admin'
  accountStatus: 'All' | 'Active' | 'Banned'
  sellerStatus: 'All' | 'Pending' | 'Approved' | 'Rejected'
  joinedFrom: string // yyyy-mm-dd or ''
  joinedTo: string // yyyy-mm-dd or ''
}

export const DEFAULT_FILTERS: UserFilters = {
  role: 'All',
  accountStatus: 'All',
  sellerStatus: 'All',
  joinedFrom: '',
  joinedTo: '',
}

export interface UserActionHandlers {
  onViewDetails: (user: AdminUser) => void
  onViewOrders: (user: AdminUser) => void
  onPromote: (user: AdminUser) => void
  onBan: (user: AdminUser) => void
  onUnban: (user: AdminUser) => void
}

