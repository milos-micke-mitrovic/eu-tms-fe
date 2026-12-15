import type { DriverDetail, DriverRequest } from '../types'

/**
 * The update request that keeps a driver exactly as loaded. `PUT /drivers/{id}`
 * replaces every field, so a change to one field (e.g. the tachograph card from
 * the tracking page) must send all the others unchanged.
 */
export function driverDetailToRequest(driver: DriverDetail): DriverRequest {
  return {
    firstName: driver.firstName,
    lastName: driver.lastName,
    jmbg: driver.jmbg ?? undefined,
    phone: driver.phone ?? undefined,
    email: driver.email ?? undefined,
    birthDate: driver.birthDate ?? undefined,
    licenseNumber: driver.licenseNumber ?? undefined,
    licenseCategories: driver.licenseCategories ?? undefined,
    adrCertificate: driver.adrCertificate ?? undefined,
    adrExpiry: driver.adrExpiry ?? undefined,
    healthCheckExpiry: driver.healthCheckExpiry ?? undefined,
    employmentDate: driver.employmentDate ?? undefined,
    companyId: driver.companyId ? Number(driver.companyId) : undefined,
    vehicleId: driver.vehicleId ? Number(driver.vehicleId) : undefined,
  }
}
