import { useState, type ComponentProps } from 'react'
import { useDebounce } from '@/shared/hooks/use-debounce'
import { Select, type SelectOption } from '@/shared/ui/select'

/**
 * Where an EntitySelect gets its options. Both members are hooks, called
 * unconditionally on every render (define them as module-level constants).
 */
export type EntityOptionSource = {
  /** First page of matches for the (debounced) search text. */
  useSearch: (search: string) => { options: SelectOption[]; loading: boolean }
  /** Label for the current value when it isn't among the search results. */
  useOption: (id: string | undefined) => SelectOption | undefined
}

type EntitySelectProps = Omit<
  ComponentProps<typeof Select>,
  'options' | 'onSearchChange' | 'searchable'
> & {
  source: EntityOptionSource
  /** Kept for call-site parity; search is always on. */
  searchable?: boolean
}

/**
 * Select over a server-searched entity list (vehicles, drivers, …) instead of
 * fetching a fixed `size: 100` page and filtering in the browser.
 */
export function EntitySelect({ source, value, ...props }: EntitySelectProps) {
  const [search, setSearch] = useState('')
  const debounced = useDebounce(search, 300)
  const { options } = source.useSearch(debounced)
  // '0' is the forms' "nothing selected" sentinel for numeric ids.
  const inResults =
    !value || value === '0' || options.some((o) => o.value === value)
  const selected = source.useOption(inResults ? undefined : value)
  const allOptions = selected && !inResults ? [selected, ...options] : options

  return (
    <Select
      {...props}
      value={value}
      options={allOptions}
      onSearchChange={setSearch}
      searchable
    />
  )
}
