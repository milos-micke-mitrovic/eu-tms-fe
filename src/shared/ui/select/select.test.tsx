import { describe, it, expect, vi, beforeAll } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Select } from './select'

vi.mock(import('react-i18next'), async (importOriginal) => ({
  ...(await importOriginal()),
  useTranslation: (() => ({
    t: (k: string) => k,
  })) as unknown as typeof import('react-i18next').useTranslation,
}))

beforeAll(() => {
  Element.prototype.scrollIntoView ??= () => {}
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver
})

describe('Select', () => {
  it('opens when the selected value itself is clicked', async () => {
    render(
      <Select
        options={[
          { value: '20', label: '20' },
          { value: '50', label: '50' },
        ]}
        value="20"
        onChange={() => {}}
      />
    )
    await userEvent.click(screen.getByText('20'))
    expect(screen.getByRole('combobox')).toHaveAttribute(
      'aria-expanded',
      'true'
    )
    expect(
      await screen.findByRole('option', { name: '50' })
    ).toBeInTheDocument()
  })
})
