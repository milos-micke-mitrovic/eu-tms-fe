import { z } from 'zod'
import i18n from '@/i18n'
// isValidJmbg removed — autofill between JMBG and birthDate replaces validation

export const vehicleSchema = z.object({
  regNumber: z.string().min(1),
  make: z.string().min(1),
  model: z.string().min(1),
  year: z.coerce.number<number>().min(1900).max(2100).optional().nullable(),
  vin: z.string().optional().nullable(),
  vehicleType: z.enum(['TRUCK', 'TRACTOR', 'TRAILER', 'SEMI_TRAILER']),
  fuelType: z.enum(['DIESEL', 'PETROL', 'LPG', 'CNG', 'ELECTRIC']),
  ownership: z.enum(['OWNED', 'LEASED', 'RENTED']).optional().nullable(),
  cargoCapacityKg: z.coerce.number<number>().positive().optional().nullable(),
  cargoVolumeM3: z.coerce.number<number>().positive().optional().nullable(),
  avgConsumptionL100km: z.coerce
    .number<number>()
    .positive()
    .optional()
    .nullable(),
  odometerKm: z.coerce.number<number>().min(0).optional().nullable(),
  currentDriverId: z.coerce.number<number>().positive().optional().nullable(),
})

/** Tachograph card number as the backend stores it: no spaces, upper case. */
export function normalizeTachoCard(value: string | null | undefined): string {
  return (value ?? '').replace(/\s/g, '').toUpperCase()
}

/** Empty (no card) or 16 letters/digits: 14 identify the holder, 2 are the replacement/renewal index. */
export function isValidTachoCard(value: string | null | undefined): boolean {
  const card = normalizeTachoCard(value)
  return card === '' || /^[A-Z0-9]{16}$/.test(card)
}

/**
 * The i18n key (`fleet` namespace) for a backend error about the tachograph
 * card, or null when the error is about something else.
 */
export function tachoCardErrorKey(errorData: unknown): string | null {
  const data = errorData as { errorCode?: string; message?: string } | null
  if (data?.errorCode === 'INVALID_TACHO_CARD')
    return 'drivers.tachoCardInvalid'
  // DuplicateResourceException("Driver", "tachoCardNumber", card)
  if (
    data?.errorCode === 'DUPLICATE_RESOURCE' &&
    data.message?.includes('tachoCardNumber')
  ) {
    return 'drivers.tachoCardTaken'
  }
  return null
}

export const driverSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  jmbg: z
    .string()
    .regex(/^(\d{13})?$/, { message: 'JMBG mora imati 13 cifara' })
    .optional()
    .or(z.literal(''))
    .nullable(),
  phone: z.string().optional().nullable(),
  email: z.string().email().optional().or(z.literal('')).nullable(),
  birthDate: z.string().optional().nullable(),
  licenseNumber: z.string().optional().nullable(),
  licenseCategories: z.string().optional().nullable(),
  adrCertificate: z.boolean().optional().nullable(),
  adrExpiry: z.string().optional().nullable(),
  healthCheckExpiry: z.string().optional().nullable(),
  employmentDate: z.string().optional().nullable(),
  vehicleId: z.coerce.number<number>().positive().optional().nullable(),
  tachoCardNumber: z
    .string()
    .optional()
    .nullable()
    .refine(isValidTachoCard, {
      error: () => i18n.t('fleet:drivers.tachoCardInvalid'),
    }),
})

export const trailerSchema = z.object({
  regNumber: z.string().min(1),
  type: z.enum([
    'CURTAIN',
    'BOX',
    'REFRIGERATED',
    'FLATBED',
    'TANK',
    'CONTAINER',
  ]),
  lengthM: z.coerce.number<number>().positive().optional().nullable(),
  capacityKg: z.coerce.number<number>().positive().optional().nullable(),
  year: z.coerce.number<number>().min(1900).max(2100).optional().nullable(),
  ownership: z.enum(['OWNED', 'LEASED', 'RENTED']).optional().nullable(),
})

export const documentUploadSchema = z.object({
  documentType: z.string().min(1),
  expirationDate: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
})

export type VehicleFormData = z.infer<typeof vehicleSchema>
export type DriverFormData = z.infer<typeof driverSchema>
export type TrailerFormData = z.infer<typeof trailerSchema>
export type DocumentUploadFormData = z.infer<typeof documentUploadSchema>
