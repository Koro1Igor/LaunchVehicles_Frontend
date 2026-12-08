// AUTO-GENERATED from openapi/launch-vehicles.json by scripts/generate-api.mjs. Do not edit.
import axios from "axios"

export type PublishInput = { "short_description": string; "payload_kg": number; "sea_level_thrust_kn": number }
export type LikeInput = { "value": 0 | 1 }
export type LaunchVehicle = { "id"?: number; "name"?: string; "short_description"?: (string) | null; "status"?: "draft" | "published" | "deleted"; "image_name"?: (string) | null; "video_name"?: (string) | null; "image_url"?: (string) | null; "video_url"?: (string) | null; "payload_kg"?: (number) | null; "sea_level_thrust_kn"?: (number) | null; "created_at"?: string; "formed_at"?: (string) | null; "completed_at"?: (string) | null; "creator_id"?: number; "moderator_id"?: (number) | null; "like_count"?: number }
export type LaunchVehicleListItem = LaunchVehicle & { "is_creator"?: 0 | 1; "liked"?: 0 | 1 }
export type LaunchVehicleFeedItem = LaunchVehicle & { "liked"?: 0 | 1; "is_creator"?: 0 | 1; "session_id"?: string; "feed_position"?: number; "feed_count"?: number; "feed_batch"?: number }
export type LikeResponse = { "id"?: number; "liked"?: 0 | 1; "like_count"?: number }

export class LaunchVehiclesApi {
  async getLaunchVehicles(input: { payload_min?: number; payload_max?: number; page?: number; limit?: number }, token: string | null = null): Promise<{ "items": Array<LaunchVehicleListItem>; "page": number; "limit": number; "total": number; "total_pages": number; "query_ms": number }> {
    const response = await axios.request<{ "items": Array<LaunchVehicleListItem>; "page": number; "limit": number; "total": number; "total_pages": number; "query_ms": number }>({
      method: "GET",
      url: `/api/launch-vehicles`,
      timeout: 8000,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      params: { payload_min: input.payload_min, payload_max: input.payload_max, page: input.page, limit: input.limit },
    })
    return response.data
  }

  async createLaunchVehicle(input: { name: string; image: Blob; video: Blob }, token: string | null = null): Promise<LaunchVehicle> {
    const formData = new FormData()
    formData.append("name", input.name)
    formData.append("image", input.image)
    formData.append("video", input.video)
    const response = await axios.request<LaunchVehicle>({
      method: "POST",
      url: `/api/launch-vehicles`,
      timeout: 120000,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      data: formData,
    })
    return response.data
  }

  async getFeed(input: { id?: number; next?: boolean; session_id?: string }, token: string | null = null): Promise<LaunchVehicleFeedItem> {
    const response = await axios.request<LaunchVehicleFeedItem>({
      method: "GET",
      url: `/api/feed`,
      timeout: 8000,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      params: { id: input.id, next: input.next, session_id: input.session_id },
    })
    return response.data
  }

  async getDraft(input: {  }, token: string | null = null): Promise<LaunchVehicle> {
    const response = await axios.request<LaunchVehicle>({
      method: "GET",
      url: `/api/launch-vehicles/draft`,
      timeout: 8000,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
    return response.data
  }

  async publishLaunchVehicleDraft(input: { body: PublishInput }, token: string | null = null): Promise<LaunchVehicle> {
    const response = await axios.request<LaunchVehicle>({
      method: "PUT",
      url: `/api/launch-vehicles/draft`,
      timeout: 8000,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      data: input.body,
    })
    return response.data
  }

  async deleteLaunchVehicle(input: { id: number }, token: string | null = null): Promise<void> {
    const response = await axios.request<void>({
      method: "DELETE",
      url: `/api/launch-vehicles/${encodeURIComponent(String(input.id))}`,
      timeout: 8000,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
    return response.data
  }

  async setLaunchVehicleLike(input: { id: number; body: LikeInput }, token: string | null = null): Promise<LikeResponse> {
    const response = await axios.request<LikeResponse>({
      method: "POST",
      url: `/api/launch-vehicles/${encodeURIComponent(String(input.id))}/like`,
      timeout: 8000,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      data: input.body,
    })
    return response.data
  }

}

export const launchVehiclesApi = new LaunchVehiclesApi()
