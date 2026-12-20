import { request } from '@/lib/api/client'

export type PaymentStatus = 'paid' | 'pending' | 'failed' | 'refunded'
export type AnalyticsRange = 'daily' | 'weekly' | 'monthly'

export type TransactionParty = {
  id: string
  name: string
  email: string | null
  image: string | null
  phone: string | null
}

export type TransactionRefund = {
  amount: number
  refundId: string | null
  status: string | null
  reason: string | null
  refundedAt: string | null
}

export type Transaction = {
  id: string
  transactionId: string
  orderId: string
  orderNumber: string
  listingId: string
  productName: string
  productImage: string | null
  amount: number
  currency: string
  method: 'stripe'
  status: PaymentStatus
  orderStatus: string
  buyer: TransactionParty
  seller: TransactionParty
  createdAt: string | null
  paidAt: string | null
  gateway: { sessionId: string | null; paymentIntentId: string | null }
  refund: TransactionRefund | null
}

export type StripeInfo = {
  available: boolean
  paymentIntentStatus: string | null
  chargeId: string | null
  receiptUrl: string | null
  card: { brand: string; last4: string; expMonth: number; expYear: number } | null
  outcome: { type: string | null; message: string | null; networkStatus: string | null } | null
  failureMessage: string | null
  refunds: { id: string; amount: number; status: string | null; reason: string | null; createdAt: string }[]
}

export type TransactionDetail = Transaction & {
  subtotal: number
  platformFee: number
  shippingFee: number
  delivery: {
    fullName?: string
    phone?: string
    division?: string
    district?: string
    area?: string
    address?: string
  } | null
  stripe: StripeInfo
  canRefund: boolean
}

export type TransactionStats = {
  total: number
  paid: number
  pending: number
  failed: number
  refunded: number
  totalRevenue: number
  pendingAmount: number
  refundedAmount: number
  successRate: number
}

export type TransactionsResponse = {
  data: Transaction[]
  stats: TransactionStats
  page: number
  limit: number
  total: number
  totalPages: number
}

export type AnalyticsResponse = {
  range: AnalyticsRange
  series: { label: string; start: string; revenue: number; payments: number; refunded: number }[]
  summary: {
    revenue: number
    payments: number
    averagePayment: number
    refundedAmount: number
    refunds: number
  }
}

export type TransactionQuery = {
  search?: string
  status?: string
  method?: string
  from?: string
  to?: string
  sort?: string
  page?: number
  limit?: number
}

function toQuery(query: Record<string, string | number | undefined>) {
  const params = new URLSearchParams()
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && String(value).trim() !== '') params.set(key, String(value))
  })
  const text = params.toString()
  return text ? `?${text}` : ''
}

export const getTransactions = (query: TransactionQuery = {}) =>
  request<TransactionsResponse>(`/transactions${toQuery({ ...query })}`)

export const getTransactionAnalytics = (range: AnalyticsRange) =>
  request<AnalyticsResponse>(`/transactions/analytics${toQuery({ range })}`)

export const getTransactionDetail = (id: string) =>
  request<{ transaction: TransactionDetail }>(`/transactions/${encodeURIComponent(id)}`)