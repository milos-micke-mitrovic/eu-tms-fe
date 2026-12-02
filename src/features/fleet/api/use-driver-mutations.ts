import { createCrudMutations } from '@/shared/api/mutations'
import type { DriverRequest } from '../types'

const driverMutations = createCrudMutations<DriverRequest>({
  path: '/drivers',
  sync: ['drivers'],
})

export const useCreateDriver = driverMutations.useCreate
export const useUpdateDriver = driverMutations.useUpdate
export const useDeleteDriver = driverMutations.useRemove
