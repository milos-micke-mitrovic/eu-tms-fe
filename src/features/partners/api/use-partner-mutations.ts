import { createCrudMutations } from '@/shared/api/mutations'
import type { PartnerRequest } from '../types'

const partnerMutations = createCrudMutations<PartnerRequest>({
  path: '/partners',
  sync: ['partners'],
})

export const useCreatePartner = partnerMutations.useCreate
export const useUpdatePartner = partnerMutations.useUpdate
export const useDeletePartner = partnerMutations.useRemove
