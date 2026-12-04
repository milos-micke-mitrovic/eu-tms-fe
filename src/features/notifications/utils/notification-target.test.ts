import { describe, expect, it } from 'vitest'
import { notificationTarget } from './notification-target'

describe('notificationTarget', () => {
  it('opens the permit drawer for permit notifications', () => {
    expect(
      notificationTarget({ entityType: 'TRANSPORT_PERMIT', entityId: 7 })
    ).toBe('/permits?id=7')
  })

  it('opens the owner list for document notifications', () => {
    expect(
      notificationTarget({ entityType: 'VEHICLE_DOCUMENT', entityId: 3 })
    ).toBe('/vehicles')
    expect(
      notificationTarget({ entityType: 'DRIVER_DOCUMENT', entityId: 3 })
    ).toBe('/drivers')
  })

  it('returns null for anything else', () => {
    expect(notificationTarget({ entityType: 'SOMETHING', entityId: 1 })).toBe(
      null
    )
  })
})
