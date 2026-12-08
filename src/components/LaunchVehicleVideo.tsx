import { useState } from 'react'
import defaultImage from '../assets/default-launch-vehicle.svg'

type LaunchVehicleVideoProps = { videoUrl: string; poster: string }

export function LaunchVehicleVideo({ videoUrl, poster }: LaunchVehicleVideoProps) {
  const [failed, setFailed] = useState(false)
  if (!videoUrl || failed) return <img className="feed-video" src={poster || defaultImage} alt="Ракета-носитель" onError={e => { if (e.currentTarget.getAttribute('src') !== defaultImage) e.currentTarget.src = defaultImage }} />
  return <video className="feed-video" controls muted playsInline poster={poster} src={videoUrl} onError={() => setFailed(true)} />
}
