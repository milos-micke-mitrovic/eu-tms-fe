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
import { cargoTypesApi } from '../api/use-codebooks'
import { cargoTypeSchema, type CargoTypeFormData } from '../schemas'
import type { CargoType } from '../types'

const emptyValues: CargoTypeFormData = {
  name: '',
  code: '',
  adr: false,
  gmpFood: false,
  active: true,
}

type Props = { open: boolean; onClose: () => void; item: CargoType | null }

export function CargoTypeForm({ open, onClose, item }: Props) {
  const { t } = useTranslation('codebooks')

  return (
    <CodebookFormSheet
      open={open}
      onClose={onClose}
      item={item}
      schema={cargoTypeSchema}
      emptyValues={emptyValues}
      toForm={(it) => ({
        name: it.name,
        code: it.code,
        adr: it.adr,
        gmpFood: it.gmpFood,
        active: it.active,
      })}
      toRequest={(d) => ({
        name: d.name,
        code: d.code,
        adr: d.adr,
        gmpFood: d.gmpFood,
        active: d.active,
      })}
      useCreate={cargoTypesApi.useCreate}
      useUpdate={cargoTypesApi.useUpdate}
      getId={(it) => it.id}
      title={t('cargoTypes.addNew')}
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
            name="adr"
            render={({ field }) => (
              <FormItem>
                <Checkbox
                  checked={field.value}
                  onChange={field.onChange}
                  label={t('cargoTypes.adr')}
                />
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="gmpFood"
            render={({ field }) => (
              <FormItem>
                <Checkbox
                  checked={field.value}
                  onChange={field.onChange}
                  label={t('cargoTypes.gmpFood')}
                />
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
