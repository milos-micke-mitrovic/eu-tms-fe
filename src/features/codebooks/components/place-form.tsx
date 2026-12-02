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
import { placesApi } from '../api/use-codebooks'
import { placeSchema, type PlaceFormData } from '../schemas'
import type { Place } from '../types'

const emptyValues: PlaceFormData = {
  name: '',
  postalCode: '',
  countryCode: '',
  active: true,
}

type Props = { open: boolean; onClose: () => void; item: Place | null }

export function PlaceForm({ open, onClose, item }: Props) {
  const { t } = useTranslation('codebooks')

  return (
    <CodebookFormSheet
      open={open}
      onClose={onClose}
      item={item}
      schema={placeSchema}
      emptyValues={emptyValues}
      toForm={(it) => ({
        name: it.name,
        postalCode: it.postalCode ?? '',
        countryCode: it.countryCode,
        active: it.active,
      })}
      toRequest={(d) => ({
        name: d.name,
        postalCode: d.postalCode || null,
        countryCode: d.countryCode,
        active: d.active,
      })}
      useCreate={placesApi.useCreate}
      useUpdate={placesApi.useUpdate}
      getId={(it) => it.id}
      title={t('places.addNew')}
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="postalCode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('places.postalCode')}</FormLabel>
                  <FormControl>
                    <Input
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
              name="countryCode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel required>{t('places.countryCode')}</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      maxLength={2}
                      onChange={(e) =>
                        field.onChange(
                          e.target.value
                            .toUpperCase()
                            .replace(/[^A-Z]/g, '')
                            .slice(0, 2)
                        )
                      }
                    />
                  </FormControl>
                  <Caption className="text-muted-foreground">
                    {t('places.countryCodeHint')}
                  </Caption>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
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
