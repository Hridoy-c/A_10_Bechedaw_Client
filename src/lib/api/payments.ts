import { requestApp } from '@/lib/api/client'

export type BuyerPayment = {
  id: string
  orderId: string
  orderCode: string
  receiptNumber: string
  title: string
  image: string | null
  amount: number
  currency: string
  method: string
  status: 'paid'
  orderStatus: string
  paidAt: string | null
  createdAt: string | null
  receiptAvailable: true
  hostedReceiptUrl?: string
}

export type BuyerPaymentsResponse = {
  data: BuyerPayment[]
  page: number
  limit: number
  total: number
  totalPages: number
}

export type PaymentReceipt = {
  receiptNumber: string
  receiptType: 'payment_summary'
  downloadable: false
  orderId: string
  orderCode: string
  title: string
  amount: number
  currency: string
  method: string
  paidAt: string | null
  orderStatus: string
  buyerName: string | null
  deliveryCity: string | null
  hostedReceiptUrl: string | null
  notice: string
}

export const getMyPayments = (page = 1) =>
  requestApp<BuyerPaymentsResponse>(`/payments/my?page=${page}`)

export const getPaymentReceipt = (orderId: string) =>
  requestApp<{ receipt: PaymentReceipt }>(
    `/payments/my/${encodeURIComponent(orderId)}/receipt`,
  )
