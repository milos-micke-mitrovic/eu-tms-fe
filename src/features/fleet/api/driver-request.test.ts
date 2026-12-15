import { describe, expect, it } from 'vitest'
import { driverDetailToRequest } from './driver-request'
import type { DriverDetail } from '../types'

describe('driverDetailToRequest', () => {
  it('keeps every field of the loaded driver', () => {
    const driver = {
      id: '4',
      firstName: 'Nikola',
      lastName: 'Stanković',
      jmbg: '0101990710011',
      phone: '+381601234567',
      email: 'nikola@demo.rs',
      birthDate: '1990-01-01',
      licenseNumber: 'L-1',
      licenseCategories: 'C, CE',
      adrCertificate: true,
      adrExpiry: '2027-01-01',
      healthCheckExpiry: '2027-06-01',
      employmentDate: '2020-03-01',
      status: 'ACTIVE',
      companyId: '1',
      vehicleId: '3',
      vehicleRegNumber: 'BG-123-AB',
      tachoCardNumber: 'SRB0000000X00000',
      documents: [],
    } as DriverDetail

    expect(driverDetailToRequest(driver)).toEqual({
      firstName: 'Nikola',
      lastName: 'Stanković',
      jmbg: '0101990710011',
      phone: '+381601234567',
      email: 'nikola@demo.rs',
      birthDate: '1990-01-01',
      licenseNumber: 'L-1',
      licenseCategories: 'C, CE',
      adrCertificate: true,
      adrExpiry: '2027-01-01',
      healthCheckExpiry: '2027-06-01',
      employmentDate: '2020-03-01',
      companyId: 1,
      vehicleId: 3,
    })
  })

  it('leaves out the card, so the backend keeps it', () => {
    const driver = {
      id: '4',
      firstName: 'A',
      lastName: 'B',
      tachoCardNumber: 'SRB0000000X00000',
      documents: [],
    } as unknown as DriverDetail
    expect(driverDetailToRequest(driver)).not.toHaveProperty('tachoCardNumber')
  })
})
