import type { Notification } from '../types'

/**
 * Where clicking a notification takes the user, or null when it points at
 * nothing we can open.
 *
 * Permit notifications carry the permit id, so they open its drawer.
 * Document notifications carry the *document* id, not the vehicle/driver
 * that owns it (BE_Review §3.3), so for now they open the owner's list.
 */
export function notificationTarget(
  n: Pick<Notification, 'entityType' | 'entityId'>
): string | null {
  switch (n.entityType) {
    case 'TRANSPORT_PERMIT':
      return n.entityId != null ? `/permits?id=${n.entityId}` : '/permits'
    case 'VEHICLE_DOCUMENT':
      return '/vehicles'
    case 'DRIVER_DOCUMENT':
      return '/drivers'
    default:
      return null
  }
}
