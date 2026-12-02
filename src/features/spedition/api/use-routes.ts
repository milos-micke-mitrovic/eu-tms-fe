import { gql } from '@apollo/client'
import { useQuery } from '@apollo/client/react'
import { toListResult } from '@/shared/hooks'
import type {
  GetRoutesQuery,
  GetRoutesQueryVariables,
} from '@/generated/graphql'
import type { RouteListItem } from '../types'

export const GET_ROUTES = gql`
  query GetRoutes(
    $status: String
    $routeType: String
    $partnerId: ID
    $search: String
    $sortBy: String
    $sortDir: String
    $page: Int
    $size: Int
  ) {
    routes(
      status: $status
      routeType: $routeType
      partnerId: $partnerId
      search: $search
      sortBy: $sortBy
      sortDir: $sortDir
      page: $page
      size: $size
    ) {
      content {
        id
        internalNumber
        routeType
        status
        partner {
          id
          name
        }
        vehicle {
          id
          regNumber
        }
        driver {
          id
          firstName
          lastName
        }
        departureTime
        arrivalTime
        price
        currency
        totalExpenseRsd
        profit
      }
      totalElements
      totalPages
      number
      size
    }
  }
`

export function useRoutes(filter: GetRoutesQueryVariables) {
  return useQuery<GetRoutesQuery, GetRoutesQueryVariables>(GET_ROUTES, {
    variables: filter,
  })
}

/** List-page adapter for `useCrudPage`. */
export function useRouteList(filter: GetRoutesQueryVariables) {
  const query = useRoutes(filter)
  return toListResult<RouteListItem>(query, query.data?.routes)
}
