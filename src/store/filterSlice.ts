import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export type FilterState = { minPayload: number }

const initialState: FilterState = { minPayload: 0 }

const filterSlice = createSlice({
  name: 'filter',
  initialState,
  reducers: {
    setMinPayload(state, action: PayloadAction<number>) {
      state.minPayload = action.payload
    },
    resetFilter(state) {
      state.minPayload = 0
    },
  },
})

export const { setMinPayload, resetFilter } = filterSlice.actions
export default filterSlice.reducer
