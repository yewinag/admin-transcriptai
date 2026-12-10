import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export type PageKey = 'dashboard' | 'users' | 'ai-usage' | 'posts' | 'reviews' | 'support-chats'

// Client-only UI state. Server data stays in TanStack Query.
interface UiState {
  activePage: PageKey
  planEditorUserId: string | null
}

const initialState: UiState = {
  activePage: 'dashboard',
  planEditorUserId: null,
}

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setActivePage(state, action: PayloadAction<PageKey>) {
      state.activePage = action.payload
    },
    openPlanEditor(state, action: PayloadAction<string>) {
      state.planEditorUserId = action.payload
    },
    closePlanEditor(state) {
      state.planEditorUserId = null
    },
  },
})

export const { setActivePage, openPlanEditor, closePlanEditor } = uiSlice.actions
export default uiSlice.reducer
