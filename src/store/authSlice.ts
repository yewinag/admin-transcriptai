import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { authApi } from '../api/authApi'
import type { AuthSession, AuthUser } from '../types/auth'
import type { RootState } from './store'

const REFRESH_TOKEN_KEY = 'transcriptai-admin-refresh-token'

export type AuthStatus = 'checking' | 'anonymous' | 'authenticated'

interface AuthState {
  status: AuthStatus
  user: AuthUser | null
  accessToken: string | null
  refreshToken: string | null
}

const savedRefreshToken = localStorage.getItem(REFRESH_TOKEN_KEY)

const initialState: AuthState = {
  status: savedRefreshToken ? 'checking' : 'anonymous',
  user: null,
  accessToken: null,
  refreshToken: savedRefreshToken,
}

function saveRefreshToken(token: string | null) {
  if (token) localStorage.setItem(REFRESH_TOKEN_KEY, token)
  else localStorage.removeItem(REFRESH_TOKEN_KEY)
}

export const login = createAsyncThunk<AuthSession, { email: string; password: string }>(
  'auth/login',
  async ({ email, password }) => {
    const session = await authApi.login(email, password)
    saveRefreshToken(session.refreshToken)
    return session
  },
)

// Restores a session from the saved refresh token on page load.
export const restoreSession = createAsyncThunk<
  { user: AuthUser; accessToken: string },
  void,
  { state: RootState }
>('auth/restore', async (_, { getState }) => {
  const refreshToken = getState().auth.refreshToken
  if (!refreshToken) throw new Error('No saved session')
  const { token } = await authApi.refresh(refreshToken)
  const user = await authApi.me(token)
  return { user, accessToken: token }
})

// Clears the local session even if the server call fails.
export const logout = createAsyncThunk<void, void, { state: RootState }>(
  'auth/logout',
  async (_, { getState }) => {
    const refreshToken = getState().auth.refreshToken
    saveRefreshToken(null)
    if (refreshToken) await authApi.logout(refreshToken)
  },
)

const clearedState = { status: 'anonymous' as const, user: null, accessToken: null, refreshToken: null }

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(login.fulfilled, (_state, action) => ({
        status: 'authenticated',
        user: action.payload.user,
        accessToken: action.payload.token,
        refreshToken: action.payload.refreshToken,
      }))
      .addCase(login.rejected, (state) => {
        state.status = 'anonymous'
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.status = 'authenticated'
        state.user = action.payload.user
        state.accessToken = action.payload.accessToken
      })
      .addCase(restoreSession.rejected, () => {
        saveRefreshToken(null)
        return clearedState
      })
      .addCase(logout.fulfilled, () => clearedState)
      .addCase(logout.rejected, () => clearedState)
  },
})

export default authSlice.reducer
