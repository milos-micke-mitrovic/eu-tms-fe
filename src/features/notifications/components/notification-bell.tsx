import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Bell, Check, CheckCheck, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/ui/button'
import { Badge } from '@/shared/ui/badge'
import { SidebarMenuButton } from '@/shared/ui/sidebar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/shared/ui/overlay/popover'
import { BodySmall, Caption } from '@/shared/ui/typography'
import { cn, formatRelative } from '@/shared/utils'
import {
  useNotifications,
  useMarkAsRead,
  useMarkAllAsRead,
  useDeleteNotification,
} from '../api/use-notifications'
import type { Notification } from '../types'
import { activateOnKey } from '@/shared/utils/a11y'
import { notificationTarget } from '../utils/notification-target'

/** Shown in the popover; the full list is on /notifications. */
const POPOVER_LIMIT = 10

function NotificationItem({
  notification,
  onOpen,
}: {
  notification: Notification
  /** Called after a click that leads somewhere (closes the popover). */
  onOpen: () => void
}) {
  const { t } = useTranslation('navigation')
  const navigate = useNavigate()
  const markAsRead = useMarkAsRead()
  const deleteNotification = useDeleteNotification()
  const target = notificationTarget(notification)

  const handleClick = () => {
    if (!notification.read) markAsRead.mutate(notification.id)
    if (target) {
      onOpen()
      void navigate(target)
    }
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={(e) => activateOnKey(e, handleClick)}
      className={cn(
        'group hover:bg-accent/60 relative w-full cursor-pointer border-b p-3 text-left last:border-0',
        !notification.read && 'bg-muted/30'
      )}
    >
      <div className="flex gap-2 pr-14">
        <span
          aria-hidden="true"
          className={cn(
            'mt-1.5 size-2 shrink-0 rounded-full',
            notification.read ? 'bg-transparent' : 'bg-primary'
          )}
        />
        <div className={cn('min-w-0', notification.read && 'opacity-70')}>
          {!notification.read && (
            <span className="sr-only">{t('notifications.unread')}: </span>
          )}
          <BodySmall className="font-medium">{notification.title}</BodySmall>
          {notification.message !== notification.title && (
            <Caption className="text-muted-foreground line-clamp-2">
              {notification.message}
            </Caption>
          )}
          <Caption className="text-muted-foreground mt-1">
            {formatRelative(notification.createdAt)}
          </Caption>
        </div>
      </div>
      <div className="absolute top-2 right-2 flex gap-0.5 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
        {!notification.read && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              markAsRead.mutate(notification.id)
            }}
            className="text-muted-foreground hover:text-foreground rounded-sm p-1"
            aria-label={t('notifications.markRead')}
            title={t('notifications.markRead')}
          >
            <Check className="size-3.5" />
          </button>
        )}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            deleteNotification.mutate(notification.id)
          }}
          className="text-muted-foreground hover:text-destructive-text rounded-sm p-1"
          aria-label={t('common:actions.delete')}
          title={t('common:actions.delete')}
        >
          <X className="size-3.5" />
        </button>
      </div>
    </div>
  )
}

type NotificationBellProps = {
  /** `sidebar`: a full-width sidebar row (desktop); `icon`: a top-bar button. */
  variant?: 'sidebar' | 'icon'
}

export function NotificationBell({ variant = 'icon' }: NotificationBellProps) {
  const { t } = useTranslation('navigation')
  const [open, setOpen] = useState(false)
  // Same page/size as the notifications page's first page: one shared query.
  const { data, isError } = useNotifications(0, 20)
  const markAllAsRead = useMarkAllAsRead()

  const notifications = !isError && data?.content ? data.content : []
  const unreadCount = notifications.filter((n) => !n.read).length
  // Include the visible count so the name matches what's on screen.
  const label =
    unreadCount > 0
      ? `${t('sidebar.notifications')} ${unreadCount}`
      : t('sidebar.notifications')

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        {variant === 'sidebar' ? (
          <SidebarMenuButton tooltip={label} aria-label={label}>
            <Bell className="size-4" />
            <span>{t('sidebar.notifications')}</span>
            {unreadCount > 0 && (
              <Badge
                variant="destructive"
                // Collapsed sidebar: a dot on the icon instead of the count.
                className="ml-auto h-5 min-w-5 justify-center px-1.5 text-[10px] group-data-[collapsible=icon]:absolute group-data-[collapsible=icon]:top-1 group-data-[collapsible=icon]:right-1 group-data-[collapsible=icon]:size-2 group-data-[collapsible=icon]:min-w-0 group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:text-[0px]"
              >
                {unreadCount}
              </Badge>
            )}
          </SidebarMenuButton>
        ) : (
          <Button
            variant="ghost"
            size="icon"
            className="relative"
            aria-label={label}
          >
            <Bell className="size-5" />
            {unreadCount > 0 && (
              <Badge
                variant="destructive"
                className="absolute -top-1 -right-1 flex size-5 items-center justify-center p-0 text-[10px]"
              >
                {unreadCount}
              </Badge>
            )}
          </Button>
        )}
      </PopoverTrigger>
      <PopoverContent
        side={variant === 'sidebar' ? 'right' : 'bottom'}
        align={variant === 'sidebar' ? 'start' : 'end'}
        sideOffset={8}
        className="w-80 p-0"
      >
        <div className="flex items-center justify-between border-b p-3">
          <BodySmall className="font-medium">
            {t('sidebar.notifications')}
          </BodySmall>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground h-auto px-2 py-1 text-xs"
              onClick={() => markAllAsRead.mutate()}
              disabled={markAllAsRead.isPending}
            >
              <CheckCheck className="size-3.5" />
              {t('notifications.markAllRead')}
            </Button>
          )}
        </div>
        <div className="max-h-80 overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-6">
              <div className="bg-muted rounded-full p-3">
                <Bell className="text-muted-foreground size-6" />
              </div>
              <BodySmall className="font-medium">
                {t('common:table.noData')}
              </BodySmall>
            </div>
          ) : (
            notifications
              .slice(0, POPOVER_LIMIT)
              .map((n) => (
                <NotificationItem
                  key={n.id}
                  notification={n}
                  onOpen={() => setOpen(false)}
                />
              ))
          )}
        </div>
        <div className="border-t p-1">
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="w-full justify-center"
          >
            <Link to="/notifications" onClick={() => setOpen(false)}>
              {t('notifications.showAll')}
            </Link>
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
