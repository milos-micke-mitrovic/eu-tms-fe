import {
  ApolloClient,
  InMemoryCache,
  createHttpLink,
  ApolloLink,
} from '@apollo/client'
import { setContext } from '@apollo/client/link/context'
import { onError } from '@apollo/client/link/error'
import { CombinedGraphQLErrors } from '@apollo/client/errors'
import { toast } from 'sonner'
import { from, mergeMap, throwError } from 'rxjs'
import { AUTH_STORAGE_KEY } from '@/shared/utils/constants'
import { refreshTokens } from './http-client'

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'

const httpLink = createHttpLink({
  uri: `${API_BASE_URL.replace(/\/api$/, '')}/graphql`,
})

const authLink = setContext((_, { headers }) => {
  try {
    const stored = localStorage.getItem(AUTH_STORAGE_KEY)
    if (stored) {
      const { token } = JSON.parse(stored)
      if (token) {
        return {
          headers: {
            ...headers,
            Authorization: `Bearer ${token}`,
          },
        }
      }
    }
  } catch {
    // Invalid storage
  }
  return { headers }
})

const logout = () => window.dispatchEvent(new CustomEvent('auth:logout'))

const errorLink = onError(({ error, operation, forward }) => {
  const isMutation = operation.query.definitions.some(
    (d) => d.kind === 'OperationDefinition' && d.operation === 'mutation'
  )

  if (CombinedGraphQLErrors.is(error)) {
    let isUnauth = false
    for (const err of error.errors) {
      if (err.extensions?.classification === 'UNAUTHORIZED') {
        isUnauth = true
        break
      }
    }
    if (isUnauth) {
      window.dispatchEvent(new CustomEvent('auth:logout'))
    } else if (isMutation) {
      // Only toast errors for mutations — query errors are handled by UI
      const message = error.errors[0]?.message
      if (message) toast.error(message)
    }
  } else if (error && 'statusCode' in error) {
    const statusCode = (error as { statusCode: number }).statusCode
    if (statusCode === 401) {
      // Expired/invalid access token: refresh (shared with the REST client)
      // and retry once; log out only if the refresh itself fails. Before,
      // any 401 logged out, e.g. after a laptop slept past the token expiry.
      if (operation.getContext().retriedAfterRefresh) {
        logout()
        return
      }
      return from(refreshTokens()).pipe(
        mergeMap((refreshed) => {
          if (!refreshed) {
            logout()
            return throwError(() => error)
          }
          operation.setContext({ retriedAfterRefresh: true })
          // authLink runs again on forward and reads the new token.
          return forward(operation)
        })
      )
    }
  }
})

export const apolloClient = new ApolloClient({
  link: ApolloLink.from([errorLink, authLink, httpLink]),
  cache: new InMemoryCache(),
  defaultOptions: {
    watchQuery: {
      fetchPolicy: 'cache-and-network',
      errorPolicy: 'all',
    },
    query: {
      errorPolicy: 'all',
    },
  },
})
