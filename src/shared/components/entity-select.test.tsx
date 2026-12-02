import { describe, it, expect, vi, beforeAll } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { EntitySelect, type EntityOptionSource } from './entity-select'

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

const ALL = [
  { value: '1', label: 'BG-111' },
  { value: '2', label: 'NS-222' },
  { value: '3', label: 'KG-333' },
]

const searches: string[] = []
const optionLookups: (string | undefined)[] = []

function useSearch(search: string) {
  searches.push(search)
  return {
    options: ALL.filter((o) => o.label.includes(search)).slice(0, 2),
    loading: false,
  }
}
function useOption(id: string | undefined) {
  optionLookups.push(id)
  return ALL.find((o) => o.value === id)
}
const source: EntityOptionSource = { useSearch, useOption }

describe('EntitySelect', () => {
  it('shows the label of a selected entity that is not in the first page', () => {
    render(<EntitySelect source={source} value="3" onChange={vi.fn()} />)
    expect(screen.getByRole('combobox').textContent).toContain('KG-333')
    expect(optionLookups.at(-1)).toBe('3')
  })

  it('does not look up a value already in the results', () => {
    render(<EntitySelect source={source} value="1" onChange={vi.fn()} />)
    expect(optionLookups.at(-1)).toBeUndefined()
  })

  it('searches server-side (debounced) and selects a result', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const onChange = vi.fn()
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<EntitySelect source={source} onChange={onChange} searchable />)
    await user.click(screen.getByRole('combobox'))
    await user.type(
      await screen.findByPlaceholderText('select.searchPlaceholder'),
      'KG'
    )
    await act(() => vi.advanceTimersByTimeAsync(350))
    expect(searches.at(-1)).toBe('KG')
    await user.click(await screen.findByText('KG-333'))
    expect(onChange).toHaveBeenCalledWith('3')
    vi.useRealTimers()
  })
})
