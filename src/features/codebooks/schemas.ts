import { z } from 'zod'

// Mirror the BE validation (see codebook *RequestDto records):
//  - code (trailer/vehicle/cargo): UPPER_SNAKE_CASE
//  - NHM code: 4-10 digits
//  - country code: ISO-3166 alpha-2 (two uppercase letters)
const CODE_REGEX = /^[A-Z0-9_]+$/
const NHM_CODE_REGEX = /^\d{4,10}$/
const COUNTRY_CODE_REGEX = /^[A-Z]{2}$/

export const trailerTypeSchema = z.object({
  name: z.string().min(1).max(100),
  code: z.string().min(1).max(30).regex(CODE_REGEX),
  description: z.string().max(255).optional().nullable(),
  active: z.boolean(),
})

export const vehicleTypeSchema = z.object({
  name: z.string().min(1).max(100),
  code: z.string().min(1).max(30).regex(CODE_REGEX),
  active: z.boolean(),
})

export const cargoTypeSchema = z.object({
  name: z.string().min(1).max(100),
  code: z.string().min(1).max(30).regex(CODE_REGEX),
  adr: z.boolean(),
  gmpFood: z.boolean(),
  active: z.boolean(),
})

export const placeSchema = z.object({
  name: z.string().min(1).max(150),
  postalCode: z.string().max(20).optional().nullable(),
  countryCode: z.string().regex(COUNTRY_CODE_REGEX),
  active: z.boolean(),
})

export const nhmCodeSchema = z.object({
  code: z.string().min(1).max(20).regex(NHM_CODE_REGEX),
  name: z.string().min(1).max(255),
  description: z.string().max(1000).optional().nullable(),
  active: z.boolean(),
})

export type TrailerTypeFormData = z.infer<typeof trailerTypeSchema>
export type VehicleTypeFormData = z.infer<typeof vehicleTypeSchema>
export type CargoTypeFormData = z.infer<typeof cargoTypeSchema>
export type PlaceFormData = z.infer<typeof placeSchema>
export type NhmCodeFormData = z.infer<typeof nhmCodeSchema>
