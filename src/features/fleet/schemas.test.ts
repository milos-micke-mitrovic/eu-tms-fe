import { describe, it, expect } from 'vitest'
import {
  vehicleSchema,
  driverSchema,
  trailerSchema,
  documentUploadSchema,
  normalizeTachoCard,
  isValidTachoCard,
  tachoCardErrorKey,
} from './schemas'

describe('vehicleSchema', () => {
  const valid = {
    regNumber: 'BG-001-AA',
    make: 'Scania',
    model: 'R450',
    vehicleType: 'TRUCK',
    fuelType: 'DIESEL',
  }

  it('accepts valid data', () => {
    expect(vehicleSchema.safeParse(valid).success).toBe(true)
  })

  it('rejects empty regNumber', () => {
    expect(vehicleSchema.safeParse({ ...valid, regNumber: '' }).success).toBe(
      false
    )
  })

  it('rejects empty make', () => {
    expect(vehicleSchema.safeParse({ ...valid, make: '' }).success).toBe(false)
  })

  it('rejects empty model', () => {
    expect(vehicleSchema.safeParse({ ...valid, model: '' }).success).toBe(false)
  })

  it('rejects invalid vehicleType', () => {
    expect(
      vehicleSchema.safeParse({ ...valid, vehicleType: 'BUS' }).success
    ).toBe(false)
  })

  it('rejects invalid fuelType', () => {
    expect(
      vehicleSchema.safeParse({ ...valid, fuelType: 'HYDROGEN' }).success
    ).toBe(false)
  })

  it('accepts all valid vehicleTypes', () => {
    for (const t of ['TRUCK', 'TRACTOR', 'TRAILER', 'SEMI_TRAILER']) {
      expect(
        vehicleSchema.safeParse({ ...valid, vehicleType: t }).success
      ).toBe(true)
    }
  })

  it('accepts all valid fuelTypes', () => {
    for (const t of ['DIESEL', 'PETROL', 'LPG', 'CNG', 'ELECTRIC']) {
      expect(vehicleSchema.safeParse({ ...valid, fuelType: t }).success).toBe(
        true
      )
    }
  })

  it('accepts optional fields as null', () => {
    expect(
      vehicleSchema.safeParse({
        ...valid,
        year: null,
        vin: null,
        ownership: null,
      }).success
    ).toBe(true)
  })

  it('rejects year out of range', () => {
    expect(vehicleSchema.safeParse({ ...valid, year: 1800 }).success).toBe(
      false
    )
    expect(vehicleSchema.safeParse({ ...valid, year: 2200 }).success).toBe(
      false
    )
  })

  it('rejects negative capacity', () => {
    expect(
      vehicleSchema.safeParse({ ...valid, cargoCapacityKg: -100 }).success
    ).toBe(false)
  })
})

describe('driverSchema', () => {
  const valid = { firstName: 'Marko', lastName: 'Petrović' }

  it('accepts valid data', () => {
    expect(driverSchema.safeParse(valid).success).toBe(true)
  })

  it('rejects empty firstName', () => {
    expect(driverSchema.safeParse({ ...valid, firstName: '' }).success).toBe(
      false
    )
  })

  it('rejects empty lastName', () => {
    expect(driverSchema.safeParse({ ...valid, lastName: '' }).success).toBe(
      false
    )
  })

  it('accepts valid JMBG', () => {
    expect(
      driverSchema.safeParse({ ...valid, jmbg: '0101990710008' }).success
    ).toBe(true)
  })

  it('rejects invalid JMBG', () => {
    expect(
      driverSchema.safeParse({ ...valid, jmbg: '123456789012' }).success
    ).toBe(false) // 12 digits
    expect(
      driverSchema.safeParse({ ...valid, jmbg: '12345678901234' }).success
    ).toBe(false) // 14 digits
    expect(
      driverSchema.safeParse({ ...valid, jmbg: 'abcdefghijklm' }).success
    ).toBe(false) // letters
  })

  it('accepts empty JMBG (optional)', () => {
    expect(driverSchema.safeParse({ ...valid, jmbg: '' }).success).toBe(true)
    expect(driverSchema.safeParse({ ...valid, jmbg: null }).success).toBe(true)
  })

  it('accepts valid email', () => {
    expect(
      driverSchema.safeParse({ ...valid, email: 'marko@demo.rs' }).success
    ).toBe(true)
  })

  it('rejects invalid email', () => {
    expect(
      driverSchema.safeParse({ ...valid, email: 'notanemail' }).success
    ).toBe(false)
  })

  it('accepts empty email (optional)', () => {
    expect(driverSchema.safeParse({ ...valid, email: '' }).success).toBe(true)
  })
})

describe('tachograph card', () => {
  const driver = { firstName: 'Marko', lastName: 'Marković' }

  it('accepts no card', () => {
    expect(driverSchema.safeParse(driver).success).toBe(true)
    expect(
      driverSchema.safeParse({ ...driver, tachoCardNumber: '' }).success
    ).toBe(true)
    expect(
      driverSchema.safeParse({ ...driver, tachoCardNumber: null }).success
    ).toBe(true)
  })

  it('accepts 16 letters or digits, ignoring spaces and case', () => {
    expect(isValidTachoCard('SRB0000000X00000')).toBe(true)
    expect(isValidTachoCard('srb0000000x00000')).toBe(true)
    expect(isValidTachoCard('SRB 0000000X 0000 0')).toBe(true)
    expect(
      driverSchema.safeParse({ ...driver, tachoCardNumber: 'SRB0000000X00000' })
        .success
    ).toBe(true)
  })

  it('rejects the wrong length or other characters', () => {
    expect(isValidTachoCard('SRB0000000X0000')).toBe(false)
    expect(isValidTachoCard('SRB0000000X000000')).toBe(false)
    expect(isValidTachoCard('SRB-000000X00000')).toBe(false)
    expect(
      driverSchema.safeParse({ ...driver, tachoCardNumber: '123' }).success
    ).toBe(false)
  })

  it('normalizes to what the backend stores', () => {
    expect(normalizeTachoCard(' srb 0000000x 00000 ')).toBe('SRB0000000X00000')
    expect(normalizeTachoCard(null)).toBe('')
  })

  it('recognizes the backend card errors', () => {
    expect(tachoCardErrorKey({ errorCode: 'INVALID_TACHO_CARD' })).toBe(
      'drivers.tachoCardInvalid'
    )
    expect(
      tachoCardErrorKey({
        errorCode: 'DUPLICATE_RESOURCE',
        message:
          "Driver with tachoCardNumber 'SRB0000000X00000' already exists",
      })
    ).toBe('drivers.tachoCardTaken')
    expect(
      tachoCardErrorKey({
        errorCode: 'DUPLICATE_RESOURCE',
        message: "Driver with jmbg '0101990710011' already exists",
      })
    ).toBeNull()
    expect(tachoCardErrorKey(undefined)).toBeNull()
  })
})

describe('trailerSchema', () => {
  const valid = { regNumber: 'PR-001-AA', type: 'CURTAIN' }

  it('accepts valid data', () => {
    expect(trailerSchema.safeParse(valid).success).toBe(true)
  })

  it('rejects empty regNumber', () => {
    expect(trailerSchema.safeParse({ ...valid, regNumber: '' }).success).toBe(
      false
    )
  })

  it('rejects invalid type', () => {
    expect(trailerSchema.safeParse({ ...valid, type: 'OPEN' }).success).toBe(
      false
    )
  })

  it('accepts all valid types', () => {
    for (const t of [
      'CURTAIN',
      'BOX',
      'REFRIGERATED',
      'FLATBED',
      'TANK',
      'CONTAINER',
    ]) {
      expect(trailerSchema.safeParse({ ...valid, type: t }).success).toBe(true)
    }
  })

  it('rejects negative capacity', () => {
    expect(
      trailerSchema.safeParse({ ...valid, capacityKg: -500 }).success
    ).toBe(false)
  })
})

describe('documentUploadSchema', () => {
  it('accepts valid data', () => {
    expect(
      documentUploadSchema.safeParse({ documentType: 'REGISTRATION' }).success
    ).toBe(true)
  })

  it('rejects empty documentType', () => {
    expect(documentUploadSchema.safeParse({ documentType: '' }).success).toBe(
      false
    )
  })

  it('accepts optional fields', () => {
    expect(
      documentUploadSchema.safeParse({
        documentType: 'INSURANCE',
        expirationDate: null,
        notes: null,
      }).success
    ).toBe(true)
  })
})
