import type { PageResponse } from '@/shared/types'

export type { PageResponse }

/** Common fields on every codebook entity response. */
type CodebookBase = {
  id: number
  active: boolean
  createdAt: string
  updatedAt: string
}

export type TrailerType = CodebookBase & {
  name: string
  code: string
  description: string | null
}

export type VehicleType = CodebookBase & {
  name: string
  code: string
}

export type CargoType = CodebookBase & {
  name: string
  code: string
  adr: boolean
  gmpFood: boolean
}

export type Place = CodebookBase & {
  name: string
  postalCode: string | null
  countryCode: string
}

export type NhmCode = CodebookBase & {
  code: string
  name: string
  description: string | null
}

/** Read-only enum used for future dropdowns (no CRUD). */
export type EmissionClass = {
  code: string
  label: string
}

/** Result of the NHM CSV bulk import endpoint. */
export type NhmImportResult = {
  imported: number
  skipped: number
  errors: string[]
}

// ── Request payloads (create + update share the same shape) ──
export type TrailerTypeRequest = {
  name: string
  code: string
  description?: string | null
  active: boolean
}

export type VehicleTypeRequest = {
  name: string
  code: string
  active: boolean
}

export type CargoTypeRequest = {
  name: string
  code: string
  adr: boolean
  gmpFood: boolean
  active: boolean
}

export type PlaceRequest = {
  name: string
  postalCode?: string | null
  countryCode: string
  active: boolean
}

export type NhmCodeRequest = {
  code: string
  name: string
  description?: string | null
  active: boolean
}

export type CodebookListParams = {
  search?: string
  active?: boolean
  countryCode?: string
  page?: number
  size?: number
  sortBy?: string
  sortDir?: 'asc' | 'desc'
}
