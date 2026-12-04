import { describe, expect, it, vi } from 'vitest'
import {
  isRouteLoading,
  subscribeRouteLoading,
  trackRouteLoad,
} from './route-loading'

describe('trackRouteLoad', () => {
  it('reports loading until every tracked chunk settles', async () => {
    const listener = vi.fn()
    const unsubscribe = subscribeRouteLoading(listener)
    let resolveA!: (v: string) => void
    let rejectB!: (e: Error) => void
    const a = trackRouteLoad(new Promise<string>((r) => (resolveA = r)))
    const b = trackRouteLoad(new Promise<string>((_, r) => (rejectB = r)))
    expect(isRouteLoading()).toBe(true)

    resolveA('page')
    await expect(a).resolves.toBe('page')
    expect(isRouteLoading()).toBe(true)

    rejectB(new Error('chunk failed'))
    await expect(b).rejects.toThrow('chunk failed')
    expect(isRouteLoading()).toBe(false)
    expect(listener).toHaveBeenCalledTimes(4)
    unsubscribe()
  })
})
