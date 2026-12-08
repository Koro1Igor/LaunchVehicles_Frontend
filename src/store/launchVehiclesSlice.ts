import { mockOnly } from '../mode'
import axios from 'axios'
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { launchVehiclesApi } from '../generated/launchVehiclesApi'
import { mapLaunchVehicle, mapLaunchVehicleCollection } from '../api/launchVehicleMapper'
import { launchVehicles as mockLaunchVehicles } from '../mocks/launchVehicles'
import type { LaunchVehicle } from '../types/LaunchVehicle'
import type { RootState } from './store'

export type LaunchVehiclesState = {
  items: LaunchVehicle[]
  feedItem: LaunchVehicle | null
  loading: boolean
  error: string | null
  draft: LaunchVehicle | null
  pendingCount: number
}

const initialState: LaunchVehiclesState = {
  items: [],
  feedItem: null,
  loading: false,
  error: null,
  draft: null,
  pendingCount: 0,
}

function errorMessage(error: unknown) {
  return typeof error === 'object' && error && 'message' in error ? String(error.message) : 'Ошибка запроса к веб-сервису'
}

export const fetchLaunchVehicles = createAsyncThunk<LaunchVehicle[], void, { state: RootState }>(
  'launchVehicles/fetchLaunchVehicles',
  async (_, { getState }) => {
    const state = getState()
    if (mockOnly) return mockLaunchVehicles.filter(v => v.payloadKg >= state.filter.minPayload)
    try {
      const data = await launchVehiclesApi.getLaunchVehicles(
        { payload_min: state.filter.minPayload },
        state.auth.token,
      )
      return mapLaunchVehicleCollection(data)
    } catch (error) {
      if (!state.auth.isAuthenticated && axios.isAxiosError(error) && (!error.response || error.response.status >= 500)) {
        return mockLaunchVehicles.filter((vehicle) => vehicle.payloadKg >= state.filter.minPayload)
      }
      throw error
    }
  },
)

function mockFeed(params?: { id?: number; next?: boolean }): LaunchVehicle {
  const index = mockLaunchVehicles.findIndex(v => v.id === params?.id)
  if (params?.next) return mockLaunchVehicles[(index + 1) % mockLaunchVehicles.length]
  if (params?.id !== undefined && index < 0) throw new Error('Ракета не найдена')
  return mockLaunchVehicles[Math.max(index, 0)]
}

export const fetchFeed = createAsyncThunk<LaunchVehicle, { id?: number; next?: boolean } | undefined, { state: RootState }>(
  'launchVehicles/fetchFeed',
  async (params, { getState }) => {
    const state = getState()
    if (mockOnly) return mockFeed(params)
    try {
      const data = await launchVehiclesApi.getFeed(params ?? {}, state.auth.token)
      return mapLaunchVehicle(data)
    } catch (error) {
      if (!state.auth.isAuthenticated && axios.isAxiosError(error) && (!error.response || error.response.status >= 500)) {
        return mockFeed(params)
      }
      throw error
    }
  },
)

function requireToken(state: RootState) {
  if (!state.auth.token) throw new Error('Требуется авторизация')
  return state.auth.token
}

export const fetchLaunchVehicleDraft = createAsyncThunk<LaunchVehicle | null, void, { state: RootState }>(
  'launchVehicles/fetchLaunchVehicleDraft', async (_, { getState }) => {
    try {
      return mapLaunchVehicle(await launchVehiclesApi.getDraft({}, requireToken(getState())))
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) return null
      throw error
    }
  })

export const createLaunchVehicleDraft = createAsyncThunk<LaunchVehicle, { name: string; image: File; video: File }, { state: RootState }>(
  'launchVehicles/createLaunchVehicleDraft', async (input, { getState }) => {
    const token = requireToken(getState())
    const created = await launchVehiclesApi.createLaunchVehicle(input, token)
    return mapLaunchVehicle(created)
  })

export const publishLaunchVehicleDraft = createAsyncThunk<LaunchVehicle, { short_description: string; payload_kg: number; sea_level_thrust_kn: number }, { state: RootState }>(
  'launchVehicles/publishLaunchVehicleDraft', async (body, { getState }) => {
    return mapLaunchVehicle(await launchVehiclesApi.publishLaunchVehicleDraft({ body }, requireToken(getState())))
  })

export const deleteLaunchVehicle = createAsyncThunk<number, number, { state: RootState }>(
  'launchVehicles/delete',
  async (id, { getState }) => {
    const token = getState().auth.token
    if (!token) throw new Error('Требуется авторизация')
    await launchVehiclesApi.deleteLaunchVehicle({ id }, token)
    return id
  },
)

export const toggleLaunchVehicleLike = createAsyncThunk<{ id: number; liked: boolean; likeCount: number }, LaunchVehicle, { state: RootState }>(
  'launchVehicles/toggleLike',
  async (vehicle, { getState }) => {
    const token = getState().auth.token
    if (!token) throw new Error('Требуется авторизация')
    const current = await launchVehiclesApi.getFeed({ id: vehicle.id }, token)
    const result = await launchVehiclesApi.setLaunchVehicleLike({ id: vehicle.id, body: { value: current.liked ? 0 : 1 } }, token)
    return {
      id: vehicle.id,
      liked: Boolean(result.liked),
      likeCount: Number(result.like_count ?? vehicle.likeCount),
    }
  },
)

const slice = createSlice({
  name: 'launchVehicles',
  initialState,
  reducers: { clearDraft(state) { state.draft = null; state.error = null } },
  extraReducers(builder) {
    const pending = (state: LaunchVehiclesState) => {
      state.pendingCount += 1
      state.loading = true
      state.error = null
    }
    const rejected = (state: LaunchVehiclesState, action: any) => {
      state.pendingCount = Math.max(0, state.pendingCount - 1)
        state.loading = state.pendingCount > 0
      state.error = errorMessage(action.error)
    }

    builder
      .addCase(fetchLaunchVehicles.pending, pending)
      .addCase(fetchLaunchVehicles.fulfilled, (state, action) => {
        state.pendingCount = Math.max(0, state.pendingCount - 1)
        state.loading = state.pendingCount > 0
        state.items = action.payload
      })
      .addCase(fetchLaunchVehicles.rejected, rejected)
      .addCase(fetchFeed.pending, pending)
      .addCase(fetchFeed.fulfilled, (state, action) => {
        state.pendingCount = Math.max(0, state.pendingCount - 1)
        state.loading = state.pendingCount > 0
        state.feedItem = action.payload
      })
      .addCase(fetchFeed.rejected, rejected)
      .addCase(fetchLaunchVehicleDraft.pending, pending)
      .addCase(fetchLaunchVehicleDraft.fulfilled, (state, action) => {
        state.pendingCount = Math.max(0, state.pendingCount - 1)
        state.loading = state.pendingCount > 0
        state.draft = action.payload
      })
      .addCase(fetchLaunchVehicleDraft.rejected, rejected)
      .addCase(createLaunchVehicleDraft.pending, pending)
      .addCase(createLaunchVehicleDraft.fulfilled, (state, action) => {
        state.pendingCount = Math.max(0, state.pendingCount - 1)
        state.loading = state.pendingCount > 0
        state.draft = action.payload
      })
      .addCase(createLaunchVehicleDraft.rejected, rejected)
      .addCase(publishLaunchVehicleDraft.pending, pending)
      .addCase(publishLaunchVehicleDraft.fulfilled, (state, action) => {
        state.pendingCount = Math.max(0, state.pendingCount - 1)
        state.loading = state.pendingCount > 0
        state.draft = null
        state.items.unshift(action.payload)
      })
      .addCase(publishLaunchVehicleDraft.rejected, rejected)
      .addCase(deleteLaunchVehicle.pending, pending)
      .addCase(deleteLaunchVehicle.fulfilled, (state, action) => {
        state.pendingCount = Math.max(0, state.pendingCount - 1)
        state.loading = state.pendingCount > 0
        state.items = state.items.filter((v) => v.id !== action.payload)
        if (state.draft?.id === action.payload) state.draft = null
        if (state.feedItem?.id === action.payload) state.feedItem = null
      })
      .addCase(deleteLaunchVehicle.rejected, rejected)
      .addCase(toggleLaunchVehicleLike.pending, pending)
      .addCase(toggleLaunchVehicleLike.fulfilled, (state, action) => {
        state.pendingCount = Math.max(0, state.pendingCount - 1)
        state.loading = state.pendingCount > 0
        const item = state.items.find((v) => v.id === action.payload.id)
        if (item) {
          item.liked = action.payload.liked
          item.likeCount = action.payload.likeCount
        }
        if (state.feedItem?.id === action.payload.id) {
          state.feedItem.liked = action.payload.liked
          state.feedItem.likeCount = action.payload.likeCount
        }
      })
      .addCase(toggleLaunchVehicleLike.rejected, rejected)
  },
})

export const { clearDraft } = slice.actions
export default slice.reducer
