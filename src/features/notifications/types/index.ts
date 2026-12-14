export type NotificationType =
  | 'DOCUMENT_EXPIRING_7'
  | 'DOCUMENT_EXPIRING_14'
  | 'DOCUMENT_EXPIRING_30'
  // Telematics (PratiMe). TACHO_NO_CARD points at a TELEMATICS_VEHICLE; the
  // other two at the tenant's whole feed (entityType TELEMATICS).
  | 'TACHO_NO_CARD'
  | 'TELEMATICS_STALE'
  | 'TELEMATICS_REFUSED'

export type Notification = {
  id: number
  notificationType: NotificationType
  title: string
  message: string
  entityType: string
  entityId: number
  read: boolean
  createdAt: string
}
