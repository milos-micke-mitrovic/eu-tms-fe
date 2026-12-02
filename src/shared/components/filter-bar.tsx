import type { ReactNode } from 'react'

/** Row of list filters (search, selects) above a table. */
export function FilterBar({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
      {children}
    </div>
  )
}
