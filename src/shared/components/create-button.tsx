import { Plus } from 'lucide-react'
import { Button } from '@/shared/ui/button'

/** The "+ Add …" button used in page headers and empty table states. */
export function CreateButton({
  label,
  onClick,
  size,
}: {
  label: string
  onClick: () => void
  size?: 'sm'
}) {
  return (
    <Button size={size} onClick={onClick}>
      <Plus className="mr-2 size-4" />
      {label}
    </Button>
  )
}
