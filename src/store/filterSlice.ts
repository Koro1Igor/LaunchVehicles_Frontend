import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export type FilterState = { minPayload: number; page: number }

const initialState: FilterState = { minPayload: 0, page: 1 }

const filterSlice = createSlice({
  name: 'filter',
  initialState,
  reducers: {
    setMinPayload(state, action: PayloadAction<number>) {
      state.minPayload = action.payload
      state.page = 1
    },
    setPage(state, action: PayloadAction<number>) { state.page = Math.max(1, action.payload) },
    resetFilter(state) {
      state.minPayload = 0
      state.page = 1
    },
  },
})

export const { setMinPayload, setPage, resetFilter } = filterSlice.actions
export default filterSlice.reducer
