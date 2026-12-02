import { createCrudMutations } from '@/shared/api/mutations'
import type { VehicleRequest } from '../types'

const vehicleMutations = createCrudMutations<VehicleRequest>({
  path: '/vehicles',
  sync: ['vehicles'],
})

export const useCreateVehicle = vehicleMutations.useCreate
export const useUpdateVehicle = vehicleMutations.useUpdate
export const useDeleteVehicle = vehicleMutations.useRemove
