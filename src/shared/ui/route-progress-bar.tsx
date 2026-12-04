import { useEffect, useState, useSyncExternalStore } from 'react'
import {
  isRouteLoading,
  subscribeRouteLoading,
} from '@/shared/utils/route-loading'

/** Fast loads (a warm cache) finish before this and show nothing. */
const SHOW_DELAY_MS = 150
const TRICKLE_MS = 250
const FADE_MS = 300

/**
 * Thin brand-coloured bar across the top of the window while a lazy page chunk
 * loads. It creeps towards 90%, then fills and fades once the chunk arrives.
 * Decorative: the page's own loader is what assistive tech is told about.
 */
export function RouteProgressBar() {
  const loading = useSyncExternalStore(subscribeRouteLoading, isRouteLoading)
  // null = hidden; otherwise the bar's width as a fraction.
  const [progress, setProgress] = useState<number | null>(null)

  useEffect(() => {
    if (loading) {
      let trickle: number | undefined
      const show = window.setTimeout(() => {
        setProgress(0.15)
        trickle = window.setInterval(
          () => setProgress((p) => (p === null ? p : p + (0.9 - p) * 0.15)),
          TRICKLE_MS
        )
      }, SHOW_DELAY_MS)
      return () => {
        window.clearTimeout(show)
        window.clearInterval(trickle)
      }
    }
    // Finished: the bar renders full (below) while it fades, then hides.
    const hide = window.setTimeout(() => setProgress(null), FADE_MS)
    return () => window.clearTimeout(hide)
  }, [loading])

  if (progress === null) return null
  return (
    <div className="route-progress" aria-hidden="true">
      <div
        className="route-progress__bar"
        data-done={!loading || undefined}
        style={{ transform: `scaleX(${loading ? progress : 1})` }}
      />
    </div>
  )
}
