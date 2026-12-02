import { useTranslation } from 'react-i18next'
import { Input } from '@/shared/ui/input'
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
import { vehicleTypesApi } from '../api/use-codebooks'
import { vehicleTypeSchema, type VehicleTypeFormData } from '../schemas'
import type { VehicleType } from '../types'

const emptyValues: VehicleTypeFormData = {
  name: '',
  code: '',
  active: true,
}

type Props = { open: boolean; onClose: () => void; item: VehicleType | null }

export function VehicleTypeForm({ open, onClose, item }: Props) {
  const { t } = useTranslation('codebooks')

  return (
    <CodebookFormSheet
      open={open}
      onClose={onClose}
      item={item}
      schema={vehicleTypeSchema}
      emptyValues={emptyValues}
      toForm={(it) => ({ name: it.name, code: it.code, active: it.active })}
      toRequest={(d) => ({ name: d.name, code: d.code, active: d.active })}
      useCreate={vehicleTypesApi.useCreate}
      useUpdate={vehicleTypesApi.useUpdate}
      getId={(it) => it.id}
      title={t('vehicleTypes.addNew')}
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
