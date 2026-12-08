import type { LaunchVehicle } from '../types/LaunchVehicle'

const bucket = import.meta.env.VITE_MINIO_BUCKET || 'service-media'

function proxyMediaUrl(value: unknown): string {
  if (!value || typeof value !== 'string') return ''
  if (value.startsWith('/s3/')) return value
  if (value.startsWith('http://localhost:9000')) return value.replace('http://localhost:9000', '/s3')
  if (value.startsWith('http://127.0.0.1:9000')) return value.replace('http://127.0.0.1:9000', '/s3')
  if (/^https?:\/\//.test(value)) return value
  const clean = value.replace(/^\//, '')
  return `/s3/${bucket}/${clean}`
}

export function mapLaunchVehicle(raw: any): LaunchVehicle {
  return {
    id: Number(raw.id ?? 0),
    name: String(raw.name ?? 'Без названия'),
    shortDescription: String(raw.short_description ?? raw.shortDescription ?? ''),
    payloadKg: Number(raw.payload_kg ?? raw.payloadKg ?? 0),
    seaLevelThrustKn: Number(raw.sea_level_thrust_kn ?? raw.seaLevelThrustKn ?? 0),
    imageUrl: proxyMediaUrl(raw.image_url ?? raw.image_name ?? raw.imageUrl),
    videoUrl: proxyMediaUrl(raw.video_url ?? raw.video_name ?? raw.videoUrl),
    likeCount: Number(raw.like_count ?? raw.likeCount ?? 0),
    liked: Boolean(raw.liked),
    isCreator: Boolean(raw.is_creator ?? raw.isCreator),
    feedPosition: raw.feed_position,
    feedCount: raw.feed_count,
    feedBatch: raw.feed_batch,
    status: raw.status ? String(raw.status) : undefined,
  }
}

export function mapLaunchVehicleCollection(data: any): LaunchVehicle[] {
  const items = Array.isArray(data) ? data : Array.isArray(data?.items) ? data.items : []
  return items.map(mapLaunchVehicle)
}
