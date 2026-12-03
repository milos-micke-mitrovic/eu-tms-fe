import type { ReactNode } from 'react'
import { H3 } from '@/shared/ui/typography'

type PageHeaderProps = {
  /** Page title — always rendered, same position on every page. */
  title: string
  /** Primary action(s), shown at the end of the title row (e.g. an "Add" button). */
  action?: ReactNode
  /**
   * Optional page-level tab switcher (a `<TabsList>`), rendered directly under
   * the title row with a consistent gap. Must be used inside a `<Tabs>` root in
   * the page so its `<TabsContent>` siblings share the same context.
   *
   * Table/section filters are NOT part of the header — keep them in the page
   * body next to the table/content they filter.
   */
  tabs?: ReactNode
}

/**
 * Standard top section for every page: a title (mandatory) with optional
 * trailing actions and an optional tab switcher. Owning these here keeps the
 * title position, action placement, and tab spacing identical across pages.
 */
export function PageHeader({ title, action, tabs }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-4">
      {/* min-h-9 keeps the title row the same height whether or not an action
          button (h-9) is present, so the title sits at a consistent position. */}
      <div className="flex flex-col gap-3 sm:min-h-9 sm:flex-row sm:items-center sm:justify-between">
        <H3 as="h1">{title}</H3>
        {action}
      </div>
      {tabs}
    </div>
  )
}
