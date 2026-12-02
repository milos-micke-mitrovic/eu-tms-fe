import { useEffect, type ReactNode } from 'react'
import { useForm, type UseFormReturn, type FieldValues } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { ZodType } from 'zod'
import { useTranslation } from 'react-i18next'
import { setFormFieldErrors } from '@/shared/utils'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/shared/ui/overlay/sheet'
import { Button } from '@/shared/ui/button'
import { Form } from '@/shared/ui/form'

type CodebookFormSheetProps<TForm extends FieldValues, TReq, TItem> = {
  open: boolean
  onClose: () => void
  item: TItem | null
  /** Input and output must match (no coerce/default transforms) so fields hold TForm. */
  schema: ZodType<TForm, TForm>
  emptyValues: TForm
  toForm: (item: TItem) => TForm
  toRequest: (data: TForm) => TReq
  useCreate: () => {
    mutateAsync: (data: TReq) => Promise<unknown>
    isPending: boolean
  }
  useUpdate: () => {
    mutateAsync: (vars: { id: number; data: TReq }) => Promise<unknown>
    isPending: boolean
  }
  getId: (item: TItem) => number
  title: string
  children: (form: UseFormReturn<TForm>) => ReactNode
}

/**
 * Shared scaffold for codebook create/edit forms: a Sheet drawer with the save
 * button in the header, react-hook-form + zod wiring, prefill-on-edit, and
 * create-vs-update submit. Each codebook only supplies its fields + mappers.
 */
export function CodebookFormSheet<TForm extends FieldValues, TReq, TItem>({
  open,
  onClose,
  item,
  schema,
  emptyValues,
  toForm,
  toRequest,
  useCreate,
  useUpdate,
  getId,
  title,
  children,
}: CodebookFormSheetProps<TForm, TReq, TItem>) {
  const { t } = useTranslation('codebooks')
  const isEditing = !!item

  const createMutation = useCreate()
  const updateMutation = useUpdate()
  const isPending = createMutation.isPending || updateMutation.isPending

  const form = useForm<TForm>({
    resolver: zodResolver(schema),
    defaultValues: emptyValues as never,
  })

  useEffect(() => {
    if (!open) return
    form.reset(item ? toForm(item) : emptyValues)
    // Intentionally only re-sync when the sheet opens or the edited item changes.
  }, [open, item])

  const onSubmit = async (data: TForm) => {
    const request = toRequest(data)
    try {
      if (item) {
        await updateMutation.mutateAsync({ id: getId(item), data: request })
      } else {
        await createMutation.mutateAsync(request)
      }
      onClose()
    } catch (error) {
      setFormFieldErrors(error, form.setError)
    }
  }

  return (
    <Sheet open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <SheetContent className="sm:max-w-lg">
        <Form
          form={form}
          onSubmit={onSubmit}
          className="flex flex-1 flex-col overflow-hidden"
        >
          <SheetHeader
            actions={
              <Button type="submit" size="sm" disabled={isPending}>
                {isPending ? t('common:app.loading') : t('common:actions.save')}
              </Button>
            }
          >
            <SheetTitle>
              {isEditing ? t('common:actions.edit') : title}
            </SheetTitle>
          </SheetHeader>
          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            {children(form)}
          </div>
        </Form>
      </SheetContent>
    </Sheet>
  )
}
