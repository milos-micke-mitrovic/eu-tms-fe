import type { KeyboardEvent } from 'react'

/**
 * Keyboard activation for a non-button element that acts like a button
 * (role="button" + tabIndex): Enter or Space runs the action, like a click.
 * Use inside the handler: onKeyDown={(e) => activateOnKey(e, open)}.
 */
export function activateOnKey(e: KeyboardEvent, action: () => void): void {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    action()
  }
}
