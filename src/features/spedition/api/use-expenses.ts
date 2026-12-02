import { gql } from '@apollo/client'
import { useQuery } from '@apollo/client/react'
import { createCrudMutations } from '@/shared/api/mutations'
import type {
  ExpenseSummaryQuery,
  ExpenseSummaryQueryVariables,
} from '@/generated/graphql'
import type { ExpenseRequest } from '../types'

export const GET_EXPENSE_SUMMARY = gql`
  query ExpenseSummary($from: Date!, $to: Date!, $groupBy: String!) {
    expenseSummary(from: $from, to: $to, groupBy: $groupBy) {
      key
      totalAmountRsd
    }
  }
`

export function useExpenseSummary(from: string, to: string, groupBy: string) {
  return useQuery<ExpenseSummaryQuery, ExpenseSummaryQueryVariables>(
    GET_EXPENSE_SUMMARY,
    {
      variables: { from, to, groupBy },
      skip: !from || !to,
    }
  )
}

const expenseMutations = createCrudMutations<ExpenseRequest>({
  path: '/expenses',
  sync: ['expenses'],
})

export const useCreateExpense = expenseMutations.useCreate
export const useUpdateExpense = expenseMutations.useUpdate
export const useDeleteExpense = expenseMutations.useRemove
