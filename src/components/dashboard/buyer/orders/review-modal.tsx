'use client'

import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { ImageOff, Loader2Icon, Pencil, Star, Trash2 } from 'lucide-react'

import { formatDate, formatPrice } from '@/components/public/listing-details/format'
import StarRating from '@/components/public/listing-details/star-rating'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { createReview, deleteReview, updateReview } from '@/lib/actions/reviews'
import type { Order } from '@/lib/api/orders'
import type { Review } from '@/lib/api/reviews'
import { cn } from '@/lib/utils'

const RATING_LABELS: Record<number, string> = {
  1: 'Poor',
  2: 'Fair',
  3: 'Good',
  4: 'Very good',
  5: 'Excellent',
}

type ModalMode = 'create' | 'view' | 'edit' | 'confirm-delete'

type Props = {
  order: Order | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSaved: (orderId: string, review: Review) => void
  onDeleted: (orderId: string) => void
}

export default function ReviewModal({
  order,
  open,
  onOpenChange,
  onSaved,
  onDeleted,
}: Props) {
  const existing = order?.review ?? null
  const [mode, setMode] = useState<ModalMode>(existing ? 'view' : 'create')
  const [rating, setRating] = useState<number>(existing?.rating ?? 0)
  const [hoverRating, setHoverRating] = useState<number>(0)
  const [comment, setComment] = useState<string>(existing?.comment ?? '')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (!order) return null

  const activeStars = hoverRating || rating
  const isFormMode = mode === 'create' || mode === 'edit'

  const validate = () => {
    if (rating < 1 || rating > 5) {
      return 'Please select a star rating from 1 to 5.'
    }
    const trimmed = comment.trim()
    if (trimmed.length < 3) {
      return 'Please write at least 3 characters in your review.'
    }
    if (trimmed.length > 1000) {
      return 'Review comment must be at most 1000 characters.'
    }
    return null
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (submitting) return

    const validationError = validate()
    if (validationError) {
      setError(validationError)
      return
    }

    setSubmitting(true)
    setError(null)

    try {
      if (mode === 'create') {
        const { review } = await createReview({
          orderId: order.id,
          rating,
          comment: comment.trim(),
        })
        toast.success('Review submitted', { description: order.title })
        onSaved(order.id, review)
        onOpenChange(false)
      } else if (mode === 'edit' && existing) {
        const { review } = await updateReview(existing.id, {
          rating,
          comment: comment.trim(),
        })
        toast.success('Review updated', { description: order.title })
        onSaved(order.id, review)
        setMode('view')
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not save review. Please try again.'
      setError(msg)
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!existing || submitting) return
    setSubmitting(true)
    setError(null)

    try {
      await deleteReview(existing.id)
      toast.success('Review deleted', { description: order.title })
      onDeleted(order.id)
      onOpenChange(false)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not delete review. Please try again.'
      setError(msg)
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !submitting && onOpenChange(next)}>
      <DialogContent className="rounded-2xl border border-ink-100 bg-white p-4 sm:max-w-lg sm:p-6">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-ink-900">
            {mode === 'create'
              ? 'Write a review'
              : mode === 'edit'
                ? 'Edit your review'
                : mode === 'confirm-delete'
                  ? 'Delete this review?'
                  : 'Your review'}
          </DialogTitle>
          <DialogDescription className="text-sm text-ink-500">
            {mode === 'confirm-delete'
              ? 'This removes your rating and comment from the listing page.'
              : 'Share honest feedback about the product condition and handover.'}
          </DialogDescription>
        </DialogHeader>

        {/* Product context */}
        <div className="flex items-center gap-3 rounded-xl border border-ink-100 bg-ink-50/70 p-2.5 sm:gap-3.5 sm:p-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white ring-1 ring-ink-100 sm:h-14 sm:w-14">
            {order.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={order.image}
                alt={order.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <ImageOff className="h-5 w-5 text-ink-300" aria-hidden />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink-900">{order.title}</p>
            <p className="mt-0.5 text-xs text-ink-500">
              {formatPrice(order.total)}
              {order.createdAt ? ` · Ordered ${formatDate(order.createdAt)}` : ''}
            </p>
          </div>
        </div>

        {mode === 'view' && existing && (
          <div className="space-y-4">
            <div className="rounded-xl border border-ink-100 bg-white p-3.5 sm:p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <StarRating value={existing.rating} className="h-4 w-4" />
                  <span className="text-xs font-semibold text-ink-700">
                    {existing.rating}.0 · {RATING_LABELS[existing.rating]}
                  </span>
                </div>
                <span className="text-xs text-ink-500">{formatDate(existing.date)}</span>
              </div>
              <p className="mt-3 whitespace-pre-line break-words text-sm leading-relaxed text-ink-700">
                {existing.comment}
              </p>
            </div>

            <DialogFooter className="mx-0 mb-0 border-0 bg-transparent p-0 pt-2 sm:justify-between">
              <Button
                type="button"
                variant="destructive"
                onClick={() => setMode('confirm-delete')}
                className="h-10 w-full rounded-xl sm:w-auto"
              >
                <Trash2 className="h-4 w-4" aria-hidden />
                Delete
              </Button>
              <div className="flex flex-col-reverse gap-2 sm:flex-row">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                  className="h-10 w-full rounded-xl sm:w-auto"
                >
                  Close
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    setRating(existing.rating)
                    setComment(existing.comment)
                    setError(null)
                    setMode('edit')
                  }}
                  className="h-10 w-full rounded-xl bg-primary-700 text-white hover:bg-primary-900 sm:w-auto"
                >
                  <Pencil className="h-4 w-4" aria-hidden />
                  Edit review
                </Button>
              </div>
            </DialogFooter>
          </div>
        )}

        {mode === 'confirm-delete' && (
          <div className="space-y-4">
            {error && (
              <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {error}
              </p>
            )}
            <DialogFooter className="mx-0 mb-0 border-0 bg-transparent p-0 pt-2">
              <Button
                type="button"
                variant="outline"
                disabled={submitting}
                onClick={() => setMode('view')}
                className="h-10 w-full rounded-xl sm:w-auto"
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={submitting}
                onClick={handleDelete}
                className="h-10 w-full rounded-xl bg-rose-600 text-white hover:bg-rose-700 sm:w-auto"
              >
                {submitting && <Loader2Icon className="h-4 w-4 animate-spin" aria-hidden />}
                {submitting ? 'Deleting...' : 'Delete review'}
              </Button>
            </DialogFooter>
          </div>
        )}

        {isFormMode && (
          <form noValidate onSubmit={handleSubmit} className="space-y-4">
            {/* Star rating selector */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label className="text-sm font-semibold text-ink-800">Rating</Label>
                {activeStars > 0 && (
                  <span className="text-xs font-semibold text-primary-800">
                    {activeStars} / 5 · {RATING_LABELS[activeStars]}
                  </span>
                )}
              </div>

              <div
                role="radiogroup"
                aria-label="Star rating"
                className="grid grid-cols-5 gap-2 sm:flex sm:items-center sm:gap-2"
                onMouseLeave={() => setHoverRating(0)}
              >
                {[1, 2, 3, 4, 5].map((star) => {
                  const active = star <= activeStars
                  return (
                    <button
                      key={star}
                      type="button"
                      role="radio"
                      aria-checked={rating === star}
                      aria-label={`${star} ${star === 1 ? 'star' : 'stars'} — ${RATING_LABELS[star]}`}
                      disabled={submitting}
                      onMouseEnter={() => setHoverRating(star)}
                      onClick={() => {
                        setRating(star)
                        if (error) setError(null)
                      }}
                      className={cn(
                        'flex h-11 w-full items-center justify-center rounded-xl border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 sm:w-11',
                        active
                          ? 'border-secondary-300 bg-secondary-50 text-secondary-500'
                          : 'border-ink-200 bg-white text-ink-300 hover:border-secondary-200 hover:text-secondary-400',
                      )}
                    >
                      <Star
                        className={cn('h-5 w-5', active && 'fill-secondary-400 text-secondary-400')}
                        aria-hidden
                      />
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Comment textarea */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="review-comment" className="text-sm font-semibold text-ink-800">
                  Review comment
                </Label>
                <span className="text-xs tabular-nums text-ink-500">
                  {comment.trim().length} / 1000
                </span>
              </div>

              <Textarea
                id="review-comment"
                rows={4}
                maxLength={1000}
                disabled={submitting}
                placeholder="How was the item quality, accuracy of photos, and handover?"
                value={comment}
                onChange={(e) => {
                  setComment(e.target.value)
                  if (error) setError(null)
                }}
                aria-invalid={Boolean(error)}
                className={cn(
                  'min-h-28 rounded-xl border-ink-200 bg-white px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-ink-400 focus-visible:border-primary-700',
                  error && 'border-red-500',
                )}
              />
            </div>

            {error && (
              <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {error}
              </p>
            )}

            <DialogFooter className="mx-0 mb-0 border-0 bg-transparent p-0 pt-2">
              <Button
                type="button"
                variant="outline"
                disabled={submitting}
                onClick={() => (mode === 'edit' ? setMode('view') : onOpenChange(false))}
                className="h-10 w-full rounded-xl sm:w-auto"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={submitting}
                className="h-10 w-full rounded-xl bg-primary-700 px-5 text-white hover:bg-primary-900 sm:w-auto"
              >
                {submitting && <Loader2Icon className="h-4 w-4 animate-spin" aria-hidden />}
                {submitting
                  ? mode === 'edit'
                    ? 'Saving...'
                    : 'Submitting...'
                  : mode === 'edit'
                    ? 'Save changes'
                    : 'Submit Review'}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
