import { request, requestApp } from '@/lib/api/client'
import type { Order } from '@/lib/api/orders'
import type { Review, ReviewDistribution } from '@/lib/api/reviews'
import type { WishlistItem } from '@/lib/api/wishlist'

export type RevenuePoint = { label: string; revenue: number; orders: number }
export type RevenueSeries = Record<'daily' | 'weekly' | 'monthly', RevenuePoint[]>

export type OverviewOrder = {
  id: string
  listingId: string
  title: string
  image: string | null
  total: number
  status: string
  paymentStatus: 'paid' | 'pending' | 'failed' | 'refunded'
  buyerName: string
  sellerName: string
  createdAt: string | null
}

export type OrderStatusCounts = {
  pending: number
  paid: number
  delivered: number
  refunded: number
  cancelled: number
}

export type ListingCard = {
  id: string
  title: string
  price: number
  image: string | null
  category: string
  condition: string
  location: string
}

export type ActivityType = 'user' | 'seller_application' | 'listing' | 'order' | 'payment'

export type Activity = {
  id: string
  type: ActivityType
  title: string
  detail: string
  amount: number | null
  date: string
  href: string
}

export type AdminOverview = {
  stats: {
    totalUsers: number
    totalSellers: number
    totalListings: number
    totalOrders: number
    totalRevenue: number
    pendingSellerApplications: number
  }
  revenue: RevenueSeries
  ordersSeries: { label: string; successful: number; other: number }[]
  userGrowth: { label: string; users: number }[]
  listingStatus: { approved: number; pending: number; rejected: number; sold: number }
  paymentStatus: { paid: number; pending: number; failed: number; refunded: number }
  pending: {
    sellerApplications: number
    listings: number
    lowRatedReviews: number
    failedPayments: number
  }
  recentOrders: OverviewOrder[]
  activities: Activity[]
}

export type SellerOverview = {
  profile: {
    name: string
    businessName: string | null
    image: string | null
    sellerStatus: string
    suspended: boolean
    banned: boolean
  }
  stats: {
    totalListings: number
    activeListings: number
    pendingListings: number
    totalOrders: number
    totalRevenue: number
    totalReviews: number
  }
  sales: { totalSales: number; completed: number; pending: number; cancelled: number; refunded: number }
  orderStatus: OrderStatusCounts
  revenue: RevenueSeries
  recentListings: (ListingCard & { views: number; status: string; createdAt: string | null })[]
  recentOrders: OverviewOrder[]
  reviews: {
    total: number
    average: number
    distribution: ReviewDistribution
    latest: Review[]
  }
}

export type BuyerOverview = {
  stats: { totalOrders: number; activeOrders: number; completedOrders: number; wishlistItems: number }
  orderStatus: OrderStatusCounts
  recentOrders: OverviewOrder[]
  wishlist: WishlistItem[]
  recommended: {
    featured: ListingCard[]
    recent: ListingCard[]
    categories: { id: string; name: string; slug: string; count: number }[]
  }
  reviewReminders: Order[]
  reviewReminderTotal: number
}

export const getAdminOverview = () => request<AdminOverview>('/overview')
export const getBuyerOverview = () => requestApp<BuyerOverview>('/overview/buyer')
export const getSellerOverview = () => requestApp<SellerOverview>('/overview/seller')