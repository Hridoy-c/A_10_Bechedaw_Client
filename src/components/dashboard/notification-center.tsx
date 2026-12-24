'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  BellIcon,
  CheckCheckIcon,
  CircleAlertIcon,
  Loader2Icon,
} from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import {
  getNotifications,
  getUnreadNotificationCount,
  markAllNotificationsRead,
  markNotificationRead,
  type AppNotification,
} from '@/lib/api/notifications'
import { cn } from '@/lib/utils'

const POLL_MS = 60_000

function errorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : 'Something went wrong. Please try again.'
}

function formatNotificationTime(value: string | null) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function NotificationCenter() {
  const [open, setOpen] = useState(false)
  const [notifications, setNotifications] = useState<AppNotification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [markingAll, setMarkingAll] = useState(false)
  const mounted = useRef(true)

  const refreshCount = useCallback(async () => {
    try {
      const result = await getUnreadNotificationCount()
      if (mounted.current) setUnreadCount(result.unreadCount)
    } catch {
      // Keep the last known count; the full error is shown when the panel opens.
    }
  }, [])

  const loadNotifications = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await getNotifications({ limit: 20 })
      if (!mounted.current) return
      setNotifications(result.data)
      setUnreadCount(result.unreadCount)
    } catch (loadError) {
      if (mounted.current) setError(errorMessage(loadError))
    } finally {
      if (mounted.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    mounted.current = true
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void refreshCount()
    }, POLL_MS)
    const initialTimer = window.setTimeout(() => {
      void refreshCount()
    }, 0)
    const onFocus = () => void refreshCount()
    window.addEventListener('focus', onFocus)
    return () => {
      mounted.current = false
      window.clearInterval(timer)
      window.clearTimeout(initialTimer)
      window.removeEventListener('focus', onFocus)
    }
  }, [refreshCount])

  const handleOpenChange = (next: boolean) => {
    setOpen(next)
    if (next) void loadNotifications()
  }

  const handleRead = async (notification: AppNotification) => {
    if (notification.read || busyId) return
    setBusyId(notification.id)
    try {
      const result = await markNotificationRead(notification.id)
      setNotifications((items) =>
        items.map((item) => (item.id === notification.id ? result.notification : item)),
      )
      setUnreadCount(result.unreadCount)
    } catch (readError) {
      toast.error(errorMessage(readError))
    } finally {
      setBusyId(null)
    }
  }

  const handleMarkAll = async () => {
    if (markingAll || unreadCount === 0) return
    setMarkingAll(true)
    try {
      await markAllNotificationsRead()
      setNotifications((items) => items.map((item) => ({ ...item, read: true })))
      setUnreadCount(0)
      toast.success('All notifications marked as read')
    } catch (markError) {
      toast.error(errorMessage(markError))
    } finally {
      setMarkingAll(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={
              unreadCount > 0
                ? `Notifications, ${unreadCount} unread`
                : 'Notifications'
            }
            className="relative rounded-xl text-ink-600 hover:bg-primary-50 hover:text-primary-800"
          />
        }
      >
        <BellIcon className="h-5 w-5" aria-hidden />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </DialogTrigger>

      <DialogContent className="max-h-[85vh] overflow-hidden p-0 sm:max-w-lg">
        <DialogHeader className="border-b border-ink-100 px-5 pb-4 pt-5 pr-12">
          <div className="flex items-center justify-between gap-3">
            <div>
              <DialogTitle className="text-lg font-bold text-ink-900">
                Notifications
              </DialogTitle>
              <DialogDescription className="mt-1 text-sm text-ink-500">
                Order, payment, listing and seller application updates.
              </DialogDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={markingAll || unreadCount === 0 || loading}
              onClick={() => void handleMarkAll()}
              className="shrink-0 rounded-lg"
            >
              {markingAll ? (
                <Loader2Icon className="h-3.5 w-3.5 animate-spin" aria-hidden />
              ) : (
                <CheckCheckIcon className="h-3.5 w-3.5" aria-hidden />
              )}
              Mark all read
            </Button>
          </div>
        </DialogHeader>

        <div className="max-h-[60vh] overflow-y-auto">
          {loading ? (
            <div className="space-y-3 p-5" role="status" aria-live="polite">
              {Array.from({ length: 4 }, (_, index) => (
                <div key={index} className="space-y-2 rounded-xl border border-ink-100 p-3.5">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
              ))}
              <span className="sr-only">Loading notifications...</span>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center px-6 py-12 text-center">
              <CircleAlertIcon className="h-8 w-8 text-rose-600" aria-hidden />
              <p className="mt-3 text-sm font-semibold text-ink-900">
                Couldn&apos;t load notifications
              </p>
              <p className="mt-1 text-sm text-ink-500">{error}</p>
              <Button
                type="button"
                variant="outline"
                onClick={() => void loadNotifications()}
                className="mt-4 rounded-xl"
              >
                Try again
              </Button>
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center px-6 py-12 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-50 text-primary-700">
                <BellIcon className="h-6 w-6" aria-hidden />
              </span>
              <p className="mt-3 text-sm font-semibold text-ink-900">
                You&apos;re all caught up
              </p>
              <p className="mt-1 max-w-xs text-sm text-ink-500">
                Notifications about your orders, payments, listings and seller
                application will appear here.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-ink-100">
              {notifications.map((notification) => {
                const content = (
                  <>
                    <div className="flex items-start justify-between gap-2">
                      <p
                        className={cn(
                          'text-sm text-ink-900',
                          notification.read ? 'font-medium' : 'font-bold',
                        )}
                      >
                        {notification.title}
                      </p>
                      {!notification.read && (
                        <span
                          className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary-700"
                          aria-label="Unread"
                        />
                      )}
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-ink-600">
                      {notification.message}
                    </p>
                    <p className="mt-1.5 text-xs text-ink-400">
                      {formatNotificationTime(notification.createdAt)}
                    </p>
                  </>
                )

                return (
                  <li
                    key={notification.id}
                    className={cn(
                      'px-5 py-4 transition-colors',
                      notification.read ? 'bg-white' : 'bg-primary-50/40',
                    )}
                  >
                    {notification.href ? (
                      <Link
                        href={notification.href}
                        onClick={() => {
                          void handleRead(notification)
                          setOpen(false)
                        }}
                        className="block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
                      >
                        {content}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void handleRead(notification)}
                        className="block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
                      >
                        {content}
                      </button>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
