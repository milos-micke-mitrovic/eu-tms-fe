import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ErrorBoundary } from './error-boundary'
import { reportError } from '@/shared/monitoring/monitoring'

vi.mock('@/shared/monitoring/monitoring', () => ({ reportError: vi.fn() }))

function Boom(): never {
  throw new Error('boom')
}

describe('ErrorBoundary', () => {
  it('shows the fallback and reports the error', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    render(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>
    )
    spy.mockRestore()

    expect(screen.getByRole('button', { name: /pokušaj|retry/i })).toBeTruthy()
    expect(reportError).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'boom' }),
      expect.objectContaining({ source: 'error-boundary' })
    )
  })
})
