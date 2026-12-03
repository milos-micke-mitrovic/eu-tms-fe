import { describe, expect, it, vi } from 'vitest'
import type { KeyboardEvent } from 'react'
import { activateOnKey } from './a11y'

const key = (k: string) =>
  ({ key: k, preventDefault: vi.fn() }) as unknown as KeyboardEvent

describe('activateOnKey', () => {
  it('runs the action on Enter and Space only', () => {
    const action = vi.fn()
    for (const k of ['Enter', ' ', 'a', 'Tab']) activateOnKey(key(k), action)
    expect(action).toHaveBeenCalledTimes(2)
  })
})
