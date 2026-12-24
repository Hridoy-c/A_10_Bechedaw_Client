import { Quote, Star } from 'lucide-react'

import { initials } from '@/components/public/listing-details/format'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import type { HomeTestimonial } from '@/lib/api/home'

import { SECTION, SectionHeader } from './home-ui'

function formatTestimonialDate(value: string | null) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('en-GB', {
    month: 'short',
    year: 'numeric',
  })
}

/**
 * Only real order-backed reviews returned by the API are rendered. When there
 * are none, the section is omitted instead of fabricating testimonials.
 */
export default function TestimonialsSection({
  testimonials,
}: {
  testimonials: HomeTestimonial[]
}) {
  if (testimonials.length === 0) return null

  return (
    <section
      aria-labelledby="testimonials-heading"
      className="bg-ink-50/60 py-14 sm:py-20"
    >
      <div className={SECTION}>
        <SectionHeader
          id="testimonials-heading"
          eyebrow="Buyer reviews"
          title="What buyers say after delivery"
          text="Real reviews from buyers whose orders were delivered. Reviews are only shown after the order is complete."
          href="/browse-listings"
          cta="Browse verified listings"
        />

        <div className="mt-9 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((testimonial) => (
            <article
              key={testimonial.id}
              className="flex h-full flex-col rounded-2xl border border-ink-200 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between gap-3">
                <div
                  className="flex items-center gap-0.5"
                  aria-label={`Rated ${testimonial.rating} out of 5`}
                >
                  {Array.from({ length: 5 }, (_, index) => (
                    <Star
                      key={index}
                      className={
                        index < testimonial.rating
                          ? 'h-4 w-4 fill-secondary-400 text-secondary-500'
                          : 'h-4 w-4 text-ink-200'
                      }
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <Quote className="h-6 w-6 shrink-0 text-primary-200" aria-hidden="true" />
              </div>

              <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-ink-700">
                “{testimonial.comment}”
              </blockquote>

              <footer className="mt-5 flex items-center gap-3 border-t border-ink-100 pt-4">
                <Avatar className="h-10 w-10 border border-ink-100">
                  {testimonial.authorImage && (
                    <AvatarImage src={testimonial.authorImage} alt={testimonial.author} />
                  )}
                  <AvatarFallback className="bg-primary-50 text-xs font-bold text-primary-900">
                    {initials(testimonial.author)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink-900">
                    {testimonial.author}
                  </p>
                  <p className="truncate text-xs text-ink-500">
                    {[testimonial.productName, formatTestimonialDate(testimonial.date)]
                      .filter(Boolean)
                      .join(' · ') || 'Verified buyer'}
                  </p>
                </div>
              </footer>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
