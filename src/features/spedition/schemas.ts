import { z } from 'zod'

export const stopSchema = z.object({
  stopOrder: z.coerce.number<number>().min(1),
  stopType: z.enum([
    'LOADING',
    'UNLOADING',
    'BORDER',
    'CUSTOMS',
    'REST',
    'FUEL',
    'OTHER',
  ]),
  address: z.string().optional().nullable(),
  city: z.string().optional().nullable(),
  countryCode: z.string().min(2),
  zipCode: z.string().optional().nullable(),
  plannedArrival: z.string().optional().nullable(),
  plannedDeparture: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  companyName: z.string().optional().nullable(),
  contactName: z.string().optional().nullable(),
  contactPhone: z.string().optional().nullable(),
})

export const routeSchema = z.object({
  routeType: z.enum(['DOMESTIC', 'INTERNATIONAL']),
  partnerId: z.coerce.number<number>().positive(),
  vehicleId: z.coerce.number<number>().positive().optional().nullable(),
  driverId: z.coerce.number<number>().positive().optional().nullable(),
  trailerId: z.coerce.number<number>().positive().optional().nullable(),
  trailerRegNumber: z.string().optional().nullable(),
  departureTime: z.string().optional().nullable(),
  arrivalTime: z.string().optional().nullable(),
  cargoDescription: z.string().min(1),
  cargoType: z.string().optional().nullable(),
  cargoWeightKg: z.coerce.number<number>().positive().optional().nullable(),
  cargoVolumeM3: z.coerce.number<number>().positive().optional().nullable(),
  price: z.coerce.number<number>().min(0).optional().nullable(),
  currency: z.string().default('EUR'),
  distanceKm: z.coerce.number<number>().min(0).optional().nullable(),
  notes: z.string().optional().nullable(),
  stops: z.array(stopSchema).optional().default([]),
})

export const expenseSchema = z.object({
  category: z.string().min(1),
  amount: z.coerce.number<number>().positive(),
  currency: z.string().default('RSD'),
  exchangeRate: z.coerce.number<number>().positive().optional().nullable(),
  description: z.string().optional().nullable(),
  expenseDate: z.string().min(1),
})

export type StopFormData = z.infer<typeof stopSchema>
export type RouteFormData = z.infer<typeof routeSchema>
/** Field values before parsing (`.default()` fields are optional here). */
export type RouteFormInput = z.input<typeof routeSchema>
export type ExpenseFormData = z.infer<typeof expenseSchema>
/** Field values before parsing (`.default()` fields are optional here). */
export type ExpenseFormInput = z.input<typeof expenseSchema>
