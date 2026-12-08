import type { LaunchVehicle } from '../types/LaunchVehicle'
import falcon9Image from '../assets/launch_vehicles/falcon9.jpeg'
import falconHeavyImage from '../assets/launch_vehicles/falcon_heavy.jpeg'
import arianeImage from '../assets/launch_vehicles/ariane64.jpeg'
import protonImage from '../assets/launch_vehicles/proton_m.jpeg'
import falcon9Video from '../assets/launch_vehicles/falcon9_launch.mp4'
import falconHeavyVideo from '../assets/launch_vehicles/falcon_heavy_launch.mp4'
import arianeVideo from '../assets/launch_vehicles/ariane64_launch.mp4'

export const launchVehicles: LaunchVehicle[] = [
  { id: 1, name: 'Falcon 9', shortDescription: 'Falcon 9 — ракета-носитель SpaceX. Максимальная полезная нагрузка на геопереходную орбиту — 8 300 кг.', payloadKg: 8300, seaLevelThrustKn: 7607, imageUrl: falcon9Image, videoUrl: falcon9Video, likeCount: 12 },
  { id: 2, name: 'Falcon Heavy', shortDescription: 'Тяжёлая ракета-носитель SpaceX. Максимальная полезная нагрузка на геопереходную орбиту — 26 700 кг.', payloadKg: 26700, seaLevelThrustKn: 22819, imageUrl: falconHeavyImage, videoUrl: falconHeavyVideo, likeCount: 19 },
  { id: 3, name: 'Ariane 64', shortDescription: 'Четырёхбустерная конфигурация Ariane 6. Максимальная полезная нагрузка на стандартную геопереходную орбиту — 11 500 кг.', payloadKg: 11500, seaLevelThrustKn: 13700, imageUrl: arianeImage, videoUrl: arianeVideo, likeCount: 8 },
  { id: 4, name: 'Протон-М', shortDescription: 'Тяжёлая российская ракета-носитель.', payloadKg: 23000, seaLevelThrustKn: 10000, imageUrl: protonImage, videoUrl: '', likeCount: 6 },
  { id: 5, name: 'Союз-2.1б', shortDescription: 'Ракета-носитель семейства «Союз» для орбитальных запусков.', payloadKg: 8200, seaLevelThrustKn: 4140, imageUrl: '', videoUrl: '', likeCount: 10 },
]
