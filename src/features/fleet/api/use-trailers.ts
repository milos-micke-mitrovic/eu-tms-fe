import { gql } from '@apollo/client'
import { useQuery } from '@apollo/client/react'
import { toListResult } from '@/shared/hooks'
import type {
  GetTrailersQuery,
  GetTrailersQueryVariables,
} from '@/generated/graphql'
import type { TrailerListItem } from '../types'

export const GET_TRAILERS = gql`
  query GetTrailers($sortBy: String, $sortDir: String, $page: Int, $size: Int) {
    trailers(sortBy: $sortBy, sortDir: $sortDir, page: $page, size: $size) {
      content {
        id
        regNumber
        type
        lengthM
        capacityKg
        year
        ownership
        status
      }
      totalElements
      totalPages
      number
      size
    }
  }
`

export function useTrailers(variables: GetTrailersQueryVariables = {}) {
  return useQuery<GetTrailersQuery, GetTrailersQueryVariables>(GET_TRAILERS, {
    variables: { page: 0, size: 20, ...variables },
  })
}

/** List-page adapter for `useCrudPage`. */
export function useTrailerList(variables: GetTrailersQueryVariables) {
  const query = useTrailers(variables)
  return toListResult<TrailerListItem>(query, query.data?.trailers)
}
