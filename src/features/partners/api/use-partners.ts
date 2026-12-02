import { gql } from '@apollo/client'
import { useQuery } from '@apollo/client/react'
import { toListResult } from '@/shared/hooks'
import type {
  GetPartnersQuery,
  GetPartnersQueryVariables,
} from '@/generated/graphql'
import type { PartnerListItem } from '../types'

export const GET_PARTNERS = gql`
  query GetPartners(
    $search: String
    $partnerType: String
    $sortBy: String
    $sortDir: String
    $page: Int
    $size: Int
  ) {
    partners(
      search: $search
      partnerType: $partnerType
      sortBy: $sortBy
      sortDir: $sortDir
      page: $page
      size: $size
    ) {
      content {
        id
        name
        pib
        maticniBroj
        address
        city
        country
        zipCode
        bankAccount
        partnerType
        phone
        email
        contactPerson
        notes
      }
      totalElements
      totalPages
      number
      size
    }
  }
`

export function usePartners(filter: GetPartnersQueryVariables) {
  return useQuery<GetPartnersQuery, GetPartnersQueryVariables>(GET_PARTNERS, {
    variables: filter,
  })
}

/** List-page adapter for `useCrudPage`. */
export function usePartnerList(filter: GetPartnersQueryVariables) {
  const query = usePartners(filter)
  return toListResult<PartnerListItem>(query, query.data?.partners)
}
