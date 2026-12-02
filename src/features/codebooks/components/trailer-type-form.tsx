import { useTranslation } from 'react-i18next'
import { Input } from '@/shared/ui/input'
import { Textarea } from '@/shared/ui/textarea'
import { Checkbox } from '@/shared/ui/checkbox'
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/shared/ui/form'
import { Caption } from '@/shared/ui/typography'
import { CodebookFormSheet } from './codebook-form-sheet'
import { trailerTypesApi } from '../api/use-codebooks'
import { trailerTypeSchema, type TrailerTypeFormData } from '../schemas'
import type { TrailerType } from '../types'

const emptyValues: TrailerTypeFormData = {
  name: '',
  code: '',
  description: '',
  active: true,
}

type Props = { open: boolean; onClose: () => void; item: TrailerType | null }

export function TrailerTypeForm({ open, onClose, item }: Props) {
  const { t } = useTranslation('codebooks')

  return (
    <CodebookFormSheet
      open={open}
      onClose={onClose}
      item={item}
      schema={trailerTypeSchema}
      emptyValues={emptyValues}
      toForm={(it) => ({
        name: it.name,
        code: it.code,
        description: it.description ?? '',
        active: it.active,
      })}
      toRequest={(d) => ({
        name: d.name,
        code: d.code,
        description: d.description || null,
        active: d.active,
      })}
      useCreate={trailerTypesApi.useCreate}
      useUpdate={trailerTypesApi.useUpdate}
      getId={(it) => it.id}
      title={t('trailerTypes.addNew')}
    >
      {(form) => (
        <>
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel required>{t('fields.name')}</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="code"
            render={({ field }) => (
              <FormItem>
                <FormLabel required>{t('fields.code')}</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    onChange={(e) =>
                      field.onChange(
                        e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, '')
                      )
                    }
                  />
                </FormControl>
                <Caption className="text-muted-foreground">
                  {t('fields.codeHint')}
                </Caption>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('fields.description')}</FormLabel>
                <FormControl>
                  <Textarea
                    value={field.value ?? ''}
                    onChange={field.onChange}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="active"
            render={({ field }) => (
              <FormItem>
                <Checkbox
                  checked={field.value}
                  onChange={field.onChange}
                  label={t('fields.active')}
                />
                <FormMessage />
              </FormItem>
            )}
          />
        </>
      )}
    </CodebookFormSheet>
  )
}
