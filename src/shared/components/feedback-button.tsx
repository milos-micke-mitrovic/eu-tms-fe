import { MessageSquareText } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/ui/button'
import { useAuth } from '@/app/providers/auth-provider'
import { buildFeedbackMailto } from '@/shared/utils/feedback-mailto'
import { APP_VERSION, GIT_COMMIT } from '@/shared/monitoring/monitoring'

const FEEDBACK_EMAIL = import.meta.env.VITE_FEEDBACK_EMAIL

/**
 * Header button that opens a prefilled email to the dev team with the page,
 * app version, browser, screen size and role. Hidden when VITE_FEEDBACK_EMAIL
 * is unset.
 */
/**
 * Builds the feedback `mailto:` link (page, app version, browser, screen
 * size, role). Null when VITE_FEEDBACK_EMAIL is unset.
 */
export function useFeedbackMailto(): (() => string) | null {
  const { t } = useTranslation('common')
  const { user } = useAuth()
  if (!FEEDBACK_EMAIL) return null
  return () =>
    buildFeedbackMailto(
      FEEDBACK_EMAIL,
      {
        url: window.location.href,
        version: `${APP_VERSION}+${GIT_COMMIT}`,
        userAgent: navigator.userAgent,
        screen: `${window.screen.width}×${window.screen.height}`,
        viewport: `${window.innerWidth}×${window.innerHeight}`,
        role: user?.role ?? '-',
      },
      t
    )
}

/**
 * Icon button that opens a prefilled feedback email. Hidden when
 * VITE_FEEDBACK_EMAIL is unset.
 */
export function FeedbackButton() {
  const { t } = useTranslation('common')
  const mailto = useFeedbackMailto()
  if (!mailto) return null

  return (
    <Button variant="ghost" size="icon" asChild>
      <a
        href={mailto()}
        // Refresh just before the mail client opens: page and window size may
        // have changed since the last render.
        onClick={(e) => {
          e.currentTarget.href = mailto()
        }}
        aria-label={t('feedback.button')}
        title={t('feedback.button')}
      >
        <MessageSquareText className="size-5" />
      </a>
    </Button>
  )
}
