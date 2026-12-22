import { request, requestApp } from '@/lib/api/client'
import type { Order } from '@/lib/api/orders'
import type { Review, ReviewDistribution } from '@/lib/api/reviews'
import type { WishlistItem } from '@/lib/api/wishlist'

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled' | 'refunded'
export type PaymentStatus = 'unpaid' | 'paid' | 'failed' | 'refunded'

export type RevenuePoint = { label: string; revenue: number; payments: number }
export type RevenueSeries = Record<'daily' | 'weekly' | 'monthly', RevenuePoint[]>

export type OrderStatusCounts = Record<OrderStatus, number>
export type PaymentStatusCounts = Record<PaymentStatus, number>

export type OrderTrendPoint = {
  label: string
  orders: number
  active: number
  delivered: number
  inactive: number
}

export type ListingTrendPoint = {
  label: string
  listings: number
  approved: number
  pending: number
  rejected: number
  sold: number
}

export type PopularCategory = { id: string; name: string; slug: string; count: number }

export type PaymentSummary = {
  revenue: number
  paidAmount: number
  paidCount: number
  refundedGross: number
  refundedAmount: number
  refundedCount: number
  successfulPayments: number
}

export type OverviewOrder = {
  id: string
  listingId: string
  title: string
  image: string | null
  total: number
  status: OrderStatus
  paymentStatus: PaymentStatus
  buyerName: string
  sellerName: string
  createdAt: string | null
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
  paymentSummary: PaymentSummary
  revenue: RevenueSeries
  ordersSeries: OrderTrendPoint[]
  monthlyOrders: OrderTrendPoint[]
  monthlyListings: ListingTrendPoint[]
  userGrowth: { label: string; users: number }[]
  listingStatus: { approved: number; pending: number; rejected: number; sold: number }
  orderStatus: OrderStatusCounts
  paymentStatus: PaymentStatusCounts
  popularCategories: PopularCategory[]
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
    soldListings: number
    totalOrders: number
    totalRevenue: number
    pendingShipments: number
    totalReviews: number
  }
  sales: {
    totalSales: number
    completed: number
    pendingShipments: number
    cancelled: number
    refunded: number
  }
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
  stats: {
    totalOrders: number
    totalSpent: number
    activeOrders: number
    completedOrders: number
    wishlistItems: number
  }
  orderStatus: OrderStatusCounts
  recentOrders: OverviewOrder[]
  recentReviews: Review[]
  wishlist: WishlistItem[]
  recommended: {
    featured: ListingCard[]
    recent: ListingCard[]
    categories: PopularCategory[]
  }
  reviewReminders: Order[]
  reviewReminderTotal: number
}

export const getAdminOverview = () => request<AdminOverview>('/overview')
export const getBuyerOverview = () => requestApp<BuyerOverview>('/overview/buyer')
export const getSellerOverview = () => requestApp<SellerOverview>('/overview/seller')
