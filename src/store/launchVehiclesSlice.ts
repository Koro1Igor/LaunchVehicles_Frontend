import { mockOnly } from '../mode'
import axios from 'axios'
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { launchVehiclesApi } from '../generated/launchVehiclesApi'
import { mapLaunchVehicle, mapLaunchVehicleCollection } from '../api/launchVehicleMapper'
import { launchVehicles as mockLaunchVehicles } from '../mocks/launchVehicles'
import type { LaunchVehicle } from '../types/LaunchVehicle'
import type { RootState } from './store'

const PAGE_SIZE = 20
const feedSession = (() => {
  try { const old = sessionStorage.getItem('orbit_feed_session'); if (old && /^[0-9a-f]{32}$/.test(old)) return old } catch { /* use in-memory session */ }
  const value = Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2, '0')).join('')
  try { sessionStorage.setItem('orbit_feed_session', value) } catch { /* use in-memory session */ }
  return value
})()
type PageResult = { items: LaunchVehicle[]; total: number; totalPages: number; queryMs: number | null; requestMs: number | null; source: 'api' | 'mock' }
export type LaunchVehiclesState = {
  total: number
  totalPages: number
  queryMs: number | null
  requestMs: number | null
  source: 'api' | 'mock'
  pageRequestId: string | null
  feedRequestId: string | null
  detailRequestId: string | null
  detailItem: LaunchVehicle | null
  items: LaunchVehicle[]
  feedItem: LaunchVehicle | null
  loading: boolean
  error: string | null
  draft: LaunchVehicle | null
  pendingCount: number
}

const initialState: LaunchVehiclesState = {
  items: [],
  total: 0, totalPages: 0, queryMs: null, requestMs: null, source: 'mock', pageRequestId: null, feedRequestId: null, detailRequestId: null, detailItem: null,
  feedItem: null,
  loading: false,
  error: null,
  draft: null,
  pendingCount: 0,
}

function errorMessage(error: unknown) {
  return typeof error === 'object' && error && 'message' in error ? String(error.message) : 'Ошибка запроса к веб-сервису'
}

function mockPage(state: RootState): PageResult {
  const filtered = mockLaunchVehicles.filter(v => v.payloadKg >= state.filter.minPayload).sort((a,b) => a.payloadKg-b.payloadKg || a.id-b.id)
  const start = (state.filter.page-1)*PAGE_SIZE
  return { items: filtered.slice(start,start+PAGE_SIZE), total: filtered.length, totalPages: Math.ceil(filtered.length/PAGE_SIZE), queryMs: null, requestMs: null, source: 'mock' }
}
export const fetchLaunchVehicles = createAsyncThunk<PageResult, void, { state: RootState }>(
  'launchVehicles/fetchLaunchVehicles', async (_, { getState }) => {
    const state = getState()
    if (mockOnly) return mockPage(state)
    try {
      const started = performance.now()
      const data = await launchVehiclesApi.getLaunchVehicles({ payload_min: state.filter.minPayload, page: state.filter.page, limit: PAGE_SIZE }, state.auth.token)
      return { items: mapLaunchVehicleCollection(data), total: data.total, totalPages: data.total_pages, queryMs: data.query_ms, requestMs: performance.now()-started, source: 'api' }
    } catch (error) {
      if (!state.auth.isAuthenticated && axios.isAxiosError(error) && (!error.response || error.response.status >= 500)) return mockPage(state)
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
      const data = await launchVehiclesApi.getFeed({ ...params, session_id: feedSession }, state.auth.token)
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
      .addCase(fetchLaunchVehicles.pending, (state, action) => { pending(state); state.pageRequestId = action.meta.requestId })
      .addCase(fetchLaunchVehicles.fulfilled, (state, action) => {
        state.pendingCount = Math.max(0, state.pendingCount - 1)
        state.loading = state.pendingCount > 0
        if (state.pageRequestId !== action.meta.requestId) return
        state.items = action.payload.items
        state.total = action.payload.total
        state.totalPages = action.payload.totalPages
        state.queryMs = action.payload.queryMs
        state.requestMs = action.payload.requestMs
        state.source = action.payload.source
      })
      .addCase(fetchLaunchVehicles.rejected, (state, action) => {
        if (state.pageRequestId === action.meta.requestId) rejected(state, action)
        else { state.pendingCount = Math.max(0, state.pendingCount-1); state.loading = state.pendingCount > 0 }
      })
      .addCase(fetchFeed.pending, (state, action) => {
        pending(state)
        if (action.meta.arg?.id !== undefined && !action.meta.arg.next) state.detailRequestId = action.meta.requestId
        else state.feedRequestId = action.meta.requestId
      })
      .addCase(fetchFeed.fulfilled, (state, action) => {
        state.pendingCount = Math.max(0, state.pendingCount - 1)
        state.loading = state.pendingCount > 0
        if (action.meta.arg?.id !== undefined && !action.meta.arg.next) {
          if (state.detailRequestId === action.meta.requestId) state.detailItem = action.payload
        } else if (state.feedRequestId === action.meta.requestId) state.feedItem = action.payload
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
        // The catalogue is refreshed on navigation, keeping page size and ordering intact.
      })
      .addCase(publishLaunchVehicleDraft.rejected, rejected)
      .addCase(deleteLaunchVehicle.pending, pending)
      .addCase(deleteLaunchVehicle.fulfilled, (state, action) => {
        state.pendingCount = Math.max(0, state.pendingCount - 1)
        state.loading = state.pendingCount > 0
        state.items = state.items.filter((v) => v.id !== action.payload)
        if (state.draft?.id === action.payload) state.draft = null
        if (state.feedItem?.id === action.payload) state.feedItem = null
        if (state.detailItem?.id === action.payload) state.detailItem = null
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
