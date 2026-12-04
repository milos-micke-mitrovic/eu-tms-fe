import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, waitFor } from '@testing-library/react'
import { useForm } from 'react-hook-form'
import { HttpError } from '@/shared/api/http-client'
import { reportError } from '@/shared/monitoring/monitoring'
import { Form } from './index'

vi.mock('@/shared/monitoring/monitoring', () => ({ reportError: vi.fn() }))

function TestForm({ onSubmit }: { onSubmit: () => Promise<void> }) {
  const form = useForm()
  return (
    <Form form={form} onSubmit={onSubmit}>
      <button type="submit">save</button>
    </Form>
  )
}

type Listener = (reason: unknown) => void
// Vitest runs in Node; the app tsconfig has no Node types.
const nodeProcess = (
  globalThis as unknown as {
    process: {
      on(event: string, fn: Listener): void
      off(event: string, fn: Listener): void
    }
  }
).process

/** Collects unhandled rejections while the test runs. */
function trackUnhandled() {
  const seen: unknown[] = []
  const onRejection = (reason: unknown) => seen.push(reason)
  nodeProcess.on('unhandledRejection', onRejection)
  return {
    seen,
    stop: () => nodeProcess.off('unhandledRejection', onRejection),
  }
}

afterEach(() => vi.mocked(reportError).mockReset())

describe('Form submit errors', () => {
  it('swallows a failed save (already toasted) without an unhandled rejection', async () => {
    const unhandled = trackUnhandled()
    const onSubmit = vi.fn(() =>
      Promise.reject(new HttpError(400, 'Bad Request'))
    )
    const { getByText } = render(<TestForm onSubmit={onSubmit} />)

    fireEvent.click(getByText('save'))
    await waitFor(() => expect(onSubmit).toHaveBeenCalled())
    await new Promise((r) => setTimeout(r, 0))
    unhandled.stop()

    expect(unhandled.seen).toEqual([])
    expect(reportError).not.toHaveBeenCalled()
  })

  it('reports other submit errors (bugs) instead of dropping them', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const bug = new TypeError('x is undefined')
    const { getByText } = render(
      <TestForm onSubmit={() => Promise.reject(bug)} />
    )

    fireEvent.click(getByText('save'))
    await waitFor(() =>
      expect(reportError).toHaveBeenCalledWith(bug, { source: 'form-submit' })
    )
    error.mockRestore()
  })
})
