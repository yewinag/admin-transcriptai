import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import { ApiError } from './apiClient'
import { logout } from '../store/authSlice'
import { store } from '../store/store'

// A 401 means the access token is no longer accepted: end the session.
const handleError = (error: Error) => {
  if (error instanceof ApiError && error.status === 401) {
    void store.dispatch(logout())
  }
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: handleError }),
  mutationCache: new MutationCache({ onError: handleError }),
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 30_000,
    },
  },
})
