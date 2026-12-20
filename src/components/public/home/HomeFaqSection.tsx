'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, ChevronDown, MessageCircleQuestion } from 'lucide-react'

import { HOME_FAQS } from '@/lib/data/home'
import { cn } from '@/lib/utils'

import { SECTION } from './home-ui'

export default function HomeFaqSection() {
  const [openId, setOpenId] = useState<string>(HOME_FAQS[0]?.id ?? '')

  return (
    <section aria-labelledby="home-faq-heading" className="bg-white py-14 sm:py-20">
      <div className={cn(SECTION, 'grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14')}>
        <div className="lg:sticky lg:top-24 lg:col-span-5">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
            <MessageCircleQuestion className="h-6 w-6" aria-hidden="true" />
          </span>
          <h2
            id="home-faq-heading"
            className="mt-5 font-heading text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl lg:text-[2rem]"
          >
            Common questions
          </h2>
          <p className="mt-3 text-base leading-relaxed text-ink-600">
            Quick answers on seller checks, condition labels, payment and order tracking.
          </p>
          <Link
            href="/contact"
            className="group mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-700 hover:underline"
          >
            Still have questions? Contact us
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none"
              aria-hidden="true"
            />
          </Link>
        </div>

        <div className="space-y-3 lg:col-span-7">
          {HOME_FAQS.map((item) => {
            const isOpen = openId === item.id
            const panelId = `${item.id}-panel`
            const buttonId = `${item.id}-button`

            return (
              <div
                key={item.id}
                className={cn(
                  'rounded-2xl border bg-white transition-colors',
                  isOpen ? 'border-primary-300 shadow-sm' : 'border-ink-200',
                )}
              >
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenId(isOpen ? '' : item.id)}
                    className="flex min-h-14 w-full items-center justify-between gap-4 rounded-2xl px-5 py-4 text-left text-sm font-bold text-ink-900 transition-colors hover:text-primary-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 sm:px-6 sm:text-base"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={cn(
                        'h-4 w-4 shrink-0 text-ink-500 transition-transform duration-200 motion-reduce:transition-none',
                        isOpen && 'rotate-180 text-primary-700',
                      )}
                      aria-hidden="true"
                    />
                  </button>
                </h3>

                {isOpen && (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className="px-5 pb-5 text-sm leading-relaxed text-ink-600 sm:px-6"
                  >
                    {item.answer}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}