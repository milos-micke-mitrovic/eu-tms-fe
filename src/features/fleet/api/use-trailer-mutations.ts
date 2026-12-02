import { createCrudMutations } from '@/shared/api/mutations'
import type { TrailerRequest } from '../types'

const trailerMutations = createCrudMutations<TrailerRequest>({
  path: '/trailers',
  sync: ['trailers'],
})

export const useCreateTrailer = trailerMutations.useCreate
export const useUpdateTrailer = trailerMutations.useUpdate
export const useDeleteTrailer = trailerMutations.useRemove
