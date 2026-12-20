'use client'

import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { toast } from 'sonner'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import {
  Bot,
  ChevronDown,
  CircleAlertIcon,
  ImageOff,
  MapPin,
  MessageCircle,
  Minus,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'

import { formatPrice } from '@/components/public/listing-details/format'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  sendAssistantMessage,
  type AssistantListing,
  type ChatTurn,
} from '@/lib/actions/assistant'
import { cn } from '@/lib/utils'

const WELCOME =
  "Hello! 👋 Welcome to Bechedaw.com. I'm your AI shopping assistant. How can I help you today?"

const SUGGESTIONS = [
  { label: 'Find Products', prompt: "I'd like to find a product. Can you help me search? Show me what's new." },
  { label: 'How to Buy?', prompt: 'How do I buy an item on Bechedaw?' },
  { label: 'How to Become a Seller?', prompt: 'How do I become a seller on Bechedaw?' },
  { label: 'Payment Help', prompt: 'How does payment work on Bechedaw?' },
  { label: 'Track My Order', prompt: 'I want to track my order.' },
  { label: 'Contact Support', prompt: 'How can I contact Bechedaw support?' },
]

const EASE = [0.22, 1, 0.36, 1] as const

type Message = ChatTurn & { id: number; listings?: AssistantListing[] }

/* ------------------------------ message pieces ----------------------------- */

function Inline({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
        part.length > 4 && part.startsWith('**') && part.endsWith('**') ? (
          <strong key={i} className="font-semibold">
            {part.slice(2, -2)}
          </strong>
        ) : (
          part
        ),
      )}
    </>
  )
}

/** Tiny formatter for the replies: paragraphs, "- " bullets and **bold**. */
function RichText({ text }: { text: string }) {
  const blocks: ReactNode[] = []
  let bullets: string[] = []

  const flush = () => {
    if (!bullets.length) return
    blocks.push(
      <ul key={`ul-${blocks.length}`} className="ml-4 list-disc space-y-1">
        {bullets.map((item, i) => (
          <li key={i}>
            <Inline text={item} />
          </li>
        ))}
      </ul>,
    )
    bullets = []
  }

  text.split('\n').forEach((raw) => {
    const line = raw.trim()
    const bullet = line.match(/^[-*•]\s+(.*)$/)
    if (bullet) {
      bullets.push(bullet[1])
      return
    }
    flush()
    if (line) {
      blocks.push(
        <p key={`p-${blocks.length}`}>
          <Inline text={line} />
        </p>,
      )
    }
  })
  flush()

  return <div className="space-y-2">{blocks}</div>
}

function ListingCards({ items, onNavigate }: { items: AssistantListing[]; onNavigate: () => void }) {
  return (
    <ul className="mt-2 space-y-2">
      {items.map((item) => (
        <li key={item.id}>
          <Link
            href={`/browse-listings/${item.id}`}
            onClick={onNavigate}
            className="flex gap-3 rounded-2xl border border-ink-100 bg-white p-2.5 transition-colors hover:border-primary-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
          >
            <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-ink-50 ring-1 ring-ink-100">
              {item.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.image} alt="" className="h-full w-full object-cover" />
              ) : (
                <ImageOff className="h-5 w-5 text-ink-300" aria-hidden />
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-ink-900">{item.title}</span>
              <span className="block font-heading text-sm font-bold text-primary-900">
                {formatPrice(item.price)}
              </span>
              <span className="mt-0.5 flex items-center gap-1 truncate text-xs text-ink-500">
                <MapPin className="h-3 w-3 shrink-0" aria-hidden />
                {[item.location, item.condition].filter(Boolean).join(' · ')}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

function Bubble({
  role,
  children,
}: {
  role: ChatTurn['role']
  children: ReactNode
}) {
  const isUser = role === 'user'
  return (
    <div className={cn('flex items-end gap-2', isUser && 'justify-end')}>
      {!isUser && (
        <span className="mb-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-100 text-primary-800">
          <Bot className="h-4 w-4" aria-hidden />
        </span>
      )}
      <div
        className={cn(
          'max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed',
          isUser
            ? 'rounded-br-md bg-primary-700 text-white'
            : 'rounded-bl-md border border-ink-100 bg-white text-ink-800 shadow-xs',
        )}
      >
        {children}
      </div>
    </div>
  )
}

function TypingIndicator() {
  return (
    <div className="flex items-end gap-2" role="status" aria-live="polite">
      <span className="mb-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-100 text-primary-800">
        <Bot className="h-4 w-4" aria-hidden />
      </span>
      <div className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-ink-100 bg-white px-4 py-3.5 shadow-xs">
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary-600 motion-reduce:animate-none"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
        <span className="sr-only">Bechedaw Assistant is typing</span>
      </div>
    </div>
  )
}

/* --------------------------------- widget --------------------------------- */

export default function AssistantWidget() {
  const pathname = usePathname()

  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const ticket = useRef(0) // ignores replies that arrive after "clear"
  const nextId = useRef(1)

  const runRequest = useCallback(async (history: Message[]) => {
    const current = ++ticket.current
    setLoading(true)
    setError(null)

    try {
      const { reply, listings } = await sendAssistantMessage(
        history.slice(-10).map(({ role, content }) => ({ role, content })),
      )
      if (current !== ticket.current) return
      setMessages([...history, { id: nextId.current++, role: 'assistant', content: reply, listings }])
    } catch (e) {
      if (current !== ticket.current) return
      setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.')
    } finally {
      if (current === ticket.current) setLoading(false)
    }
  }, [])

  const send = (raw: string) => {
    const content = raw.trim()
    if (!content || loading) return
    const next: Message[] = [...messages, { id: nextId.current++, role: 'user', content }]
    setMessages(next)
    setInput('')
    void runRequest(next)
  }

  const clearChat = () => {
    ticket.current += 1
    setMessages([])
    setError(null)
    setLoading(false)
    setInput('')
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    send(input)
  }

  // Keep the newest message in view.
  useEffect(() => {
    const el = scrollRef.current
    if (open && el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [messages, loading, error, open])

  // Focus the input when the window opens; Escape minimizes it.
  useEffect(() => {
    if (!open) return
    const timer = setTimeout(() => inputRef.current?.focus(), 200)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  // The pay button must never be covered, so no assistant inside checkout.
  if (pathname.startsWith('/checkout')) return null

  const hasUserMessage = messages.some((m) => m.role === 'user')

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {open && (
          <motion.section
            key="assistant-window"
            role="dialog"
            aria-label="Bechedaw Assistant"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.25, ease: EASE }}
            style={{ transformOrigin: 'bottom right' }}
            className="fixed inset-x-3 bottom-[5.5rem] z-40 flex h-[min(34rem,calc(100dvh-7rem))] flex-col overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-2xl shadow-primary-900/15 sm:inset-x-auto sm:right-5 sm:w-[390px]"
          >
            {/* Header */}
            <header className="flex items-center gap-3 bg-gradient-to-r from-primary-800 to-primary-900 px-4 py-3.5 text-white">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/20">
                <Sparkles className="h-5 w-5 text-secondary-300" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="truncate font-heading text-sm font-semibold">Bechedaw Assistant</h2>
                <p className="flex items-center gap-1.5 text-xs text-primary-100">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:hidden" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                  </span>
                  Online
                </p>
              </div>

              <button
                type="button"
                onClick={clearChat}
                disabled={messages.length === 0 && !error}
                aria-label="Clear conversation"
                title="Clear conversation"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-primary-100 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-40 disabled:hover:bg-transparent"
              >
                <Trash2 className="h-4 w-4" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Minimize chat"
                title="Minimize (keeps your conversation)"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-primary-100 transition-colors hover:bg-white/10 hover:text-white"
              >
                <Minus className="h-4 w-4" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => {
                  clearChat()
                  setOpen(false)
                }}
                aria-label="Close chat"
                title="Close (ends the conversation)"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-primary-100 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </header>

            {/* Messages */}
            <div
              ref={scrollRef}
              className="flex-1 space-y-3 overflow-y-auto bg-ink-50/60 px-3.5 py-4"
              aria-live="polite"
            >
              <Bubble role="assistant">{WELCOME}</Bubble>

              {!hasUserMessage && (
                <div className="flex flex-wrap gap-2 pl-9" aria-label="Suggested questions">
                  {SUGGESTIONS.map(({ label, prompt }) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => send(prompt)}
                      disabled={loading}
                      className="rounded-full border border-primary-200 bg-white px-3 py-1.5 text-xs font-semibold text-primary-800 transition-colors hover:border-primary-600 hover:bg-primary-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 disabled:opacity-50"
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}

              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, ease: EASE }}
                >
                  <Bubble role={message.role}>
                    {message.role === 'assistant' ? (
                      <RichText text={message.content} />
                    ) : (
                      <p className="whitespace-pre-wrap break-words">{message.content}</p>
                    )}
                  </Bubble>
                  {message.listings && message.listings.length > 0 && (
                    <div className="pl-9">
                      <ListingCards items={message.listings} onNavigate={() => setOpen(false)} />
                    </div>
                  )}
                </motion.div>
              ))}

              {loading && <TypingIndicator />}

              {error && !loading && (
                <div
                  role="alert"
                  className="ml-9 rounded-2xl border border-rose-200 bg-white p-3 text-sm text-rose-800"
                >
                  <p className="flex items-start gap-2">
                    <CircleAlertIcon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                    <span>{error}</span>
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      toast.info('Retrying...')
                      void runRequest(messages)
                    }}
                    className="mt-2.5"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                    Try again
                  </Button>
                </div>
              )}
            </div>

            {/* Composer */}
            <form onSubmit={handleSubmit} className="border-t border-ink-100 bg-white p-3">
              <div className="flex items-center gap-2">
                <label htmlFor="assistant-input" className="sr-only">
                  Message Bechedaw Assistant
                </label>
                <Input
                  ref={inputRef}
                  id="assistant-input"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  maxLength={500}
                  autoComplete="off"
                  placeholder="Ask about products, buying, selling..."
                  className="h-10 rounded-xl border-ink-200 bg-ink-50/70 px-3.5 text-sm"
                />
                <Button
                  type="submit"
                  size="icon-lg"
                  disabled={loading || !input.trim()}
                  aria-label="Send message"
                  className="h-10 w-10 shrink-0 rounded-xl bg-primary-700 text-white hover:bg-primary-900"
                >
                  <Send className="h-4 w-4" aria-hidden />
                </Button>
              </div>
              <p className="mt-2 text-center text-[11px] text-ink-400">
                AI can make mistakes. Check listing details before you buy.
              </p>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Floating button */}
      <motion.button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? 'Minimize Bechedaw Assistant' : 'Open Bechedaw Assistant'}
        aria-expanded={open}
        whileHover={{ scale: 1.07 }}
        whileTap={{ scale: 0.94 }}
        className="fixed bottom-4 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-primary-700 text-white shadow-lg shadow-primary-900/30 transition-colors hover:bg-primary-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 sm:bottom-5 sm:right-5"
      >
        {!open && (
          <span
            aria-hidden
            className="absolute inset-0 animate-ping rounded-full bg-primary-600/40 [animation-duration:2.5s] motion-reduce:hidden"
          />
        )}
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={open ? 'close' : 'open'}
            initial={{ opacity: 0, rotate: -60, scale: 0.6 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={{ opacity: 0, rotate: 60, scale: 0.6 }}
            transition={{ duration: 0.15 }}
            className="relative"
          >
            {open ? <ChevronDown className="h-6 w-6" aria-hidden /> : <MessageCircle className="h-6 w-6" aria-hidden />}
          </motion.span>
        </AnimatePresence>
      </motion.button>
    </MotionConfig>
  )
}