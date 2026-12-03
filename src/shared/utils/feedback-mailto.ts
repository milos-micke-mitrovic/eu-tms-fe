export type FeedbackContext = {
  url: string
  version: string
  userAgent: string
  screen: string
  viewport: string
  role: string
}

type Translate = (key: string, options?: Record<string, string>) => string

/** Builds the prefilled `mailto:` link behind the "Send feedback" button. */
export function buildFeedbackMailto(
  to: string,
  ctx: FeedbackContext,
  t: Translate
): string {
  const subject = t('feedback.subject')
  const body = [
    t('feedback.bodyIntro'),
    '',
    '',
    '',
    '---',
    `${t('feedback.page')}: ${ctx.url}`,
    `${t('feedback.version')}: ${ctx.version}`,
    `${t('feedback.browser')}: ${ctx.userAgent}`,
    `${t('feedback.screen')}: ${ctx.screen} (${t('feedback.window')} ${ctx.viewport})`,
    `${t('feedback.role')}: ${ctx.role}`,
  ].join('\n')
  // encodeURIComponent, not URLSearchParams: mail clients expect %20, not '+'.
  return `mailto:${encodeURIComponent(to).replace(/%40/g, '@')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
