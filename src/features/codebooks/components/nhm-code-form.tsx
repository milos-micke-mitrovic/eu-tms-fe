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
import { nhmCodesApi } from '../api/use-codebooks'
import { nhmCodeSchema, type NhmCodeFormData } from '../schemas'
import type { NhmCode } from '../types'

const emptyValues: NhmCodeFormData = {
  code: '',
  name: '',
  description: '',
  active: true,
}

type Props = { open: boolean; onClose: () => void; item: NhmCode | null }

export function NhmCodeForm({ open, onClose, item }: Props) {
  const { t } = useTranslation('codebooks')

  return (
    <CodebookFormSheet
      open={open}
      onClose={onClose}
      item={item}
      schema={nhmCodeSchema}
      emptyValues={emptyValues}
      toForm={(it) => ({
        code: it.code,
        name: it.name,
        description: it.description ?? '',
        active: it.active,
      })}
      toRequest={(d) => ({
        code: d.code,
        name: d.name,
        description: d.description || null,
        active: d.active,
      })}
      useCreate={nhmCodesApi.useCreate}
      useUpdate={nhmCodesApi.useUpdate}
      getId={(it) => it.id}
      title={t('nhm.addNew')}
    >
      {(form) => (
        <>
          <FormField
            control={form.control}
            name="code"
            render={({ field }) => (
              <FormItem>
                <FormLabel required>{t('fields.code')}</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    inputMode="numeric"
                    onChange={(e) =>
                      field.onChange(
                        e.target.value.replace(/\D/g, '').slice(0, 10)
                      )
                    }
                  />
                </FormControl>
                <Caption className="text-muted-foreground">
                  {t('nhm.codeHint')}
                </Caption>
                <FormMessage />
              </FormItem>
            )}
          />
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
