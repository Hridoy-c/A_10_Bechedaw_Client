'use client'

import { useCallback, useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react'

import { CATEGORY_META } from '@/components/public/browse-listings/listing-options'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

import type { ListingStatus } from './types'

type Props = {
  images: string[]
  title: string
  category: string
  status: ListingStatus
}

export default function ListingGallery({ images, title, category, status }: Props) {
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const count = images.length

  const go = useCallback(
    (direction: 1 | -1) => setIndex((current) => (current + direction + count) % count),
    [count],
  )

  useEffect(() => {
    if (!open || count < 2) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') go(1)
      if (event.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, count, go])

  const meta = CATEGORY_META[category as keyof typeof CATEGORY_META]
  const Icon = meta?.icon

  if (count === 0) {
    return (
      <div
        className={cn(
          'relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-3xl border border-ink-100',
          meta?.tint ?? 'bg-primary-50 text-primary-700',
        )}
        style={{
          backgroundImage: 'radial-gradient(currentColor 1px, transparent 1px)',
          backgroundSize: '14px 14px',
        }}
      >
        <span className="flex h-24 w-24 items-center justify-center rounded-full bg-white/85 shadow-sm ring-1 ring-ink-100">
          {Icon ? <Icon className="h-11 w-11" strokeWidth={1.6} aria-hidden /> : null}
        </span>
        <p className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-ink-600">
          No photos uploaded
        </p>
        {status === 'sold' && <SoldOverlay />}
      </div>
    )
  }

  const arrowClass =
    'absolute top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink-800 shadow-md backdrop-blur transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600'

  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-ink-100 bg-ink-50">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open full-size image"
          className="absolute inset-0 cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary-600"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={images[index]}
            alt={`${title} - photo ${index + 1}`}
            className={cn('h-full w-full object-cover', status !== 'available' && 'opacity-80')}
          />
        </button>

        {count > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Previous image" className={cn(arrowClass, 'left-3')}>
              <ChevronLeft className="h-5 w-5" aria-hidden />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next image" className={cn(arrowClass, 'right-3')}>
              <ChevronRight className="h-5 w-5" aria-hidden />
            </button>
          </>
        )}

        <span className="pointer-events-none absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-ink-700 shadow-sm backdrop-blur">
          <Maximize2 className="h-3.5 w-3.5" aria-hidden />
          Zoom
        </span>

        {count > 1 && (
          <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-ink-900/70 px-2.5 py-1 text-xs font-medium text-white">
            {index + 1} / {count}
          </span>
        )}

        {status === 'sold' && <SoldOverlay />}
      </div>

      {count > 1 && (
        <ul className="grid grid-cols-4 gap-3 sm:grid-cols-5" aria-label="Product thumbnails">
          {images.map((src, i) => (
            <li key={`${src}-${i}`}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === index}
                className={cn(
                  'block aspect-square w-full overflow-hidden rounded-xl border-2 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600',
                  i === index ? 'border-primary-700' : 'border-transparent opacity-70 hover:opacity-100',
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="h-full w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="w-[96vw] max-w-5xl border-0 bg-ink-900/95 p-3 sm:max-w-5xl">
          <DialogTitle className="sr-only">{title}</DialogTitle>
          <DialogDescription className="sr-only">Full-size product image preview</DialogDescription>
          <div className="relative flex items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={images[index]}
              alt={`${title} - photo ${index + 1}`}
              className="max-h-[80vh] w-auto max-w-full rounded-lg object-contain"
            />
            {count > 1 && (
              <>
                <button type="button" onClick={() => go(-1)} aria-label="Previous image" className={cn(arrowClass, 'left-1')}>
                  <ChevronLeft className="h-5 w-5" aria-hidden />
                </button>
                <button type="button" onClick={() => go(1)} aria-label="Next image" className={cn(arrowClass, 'right-1')}>
                  <ChevronRight className="h-5 w-5" aria-hidden />
                </button>
              </>
            )}
          </div>
          {count > 1 && (
            <p className="text-center text-xs text-white/70">
              {index + 1} / {count}
            </p>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

function SoldOverlay() {
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-ink-900/40">
      <span className="rounded-full bg-rose-600 px-6 py-2 font-heading text-lg font-bold uppercase tracking-wider text-white shadow-lg">
        Sold
      </span>
    </div>
  )
}