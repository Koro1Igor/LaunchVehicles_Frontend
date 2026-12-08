export type LaunchVehicle = {
  id: number
  name: string
  shortDescription: string
  payloadKg: number
  seaLevelThrustKn: number
  imageUrl: string
  videoUrl: string
  likeCount: number
  liked?: boolean
  isCreator?: boolean
  feedPosition?: number
  feedCount?: number
  feedBatch?: number
  status?: string
}

export type User = {
  id: number
  name: string
  email: string
}
