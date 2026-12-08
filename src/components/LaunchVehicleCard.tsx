import { Link } from 'react-router-dom'
import { Button, Card, Stack } from 'react-bootstrap'
import type { LaunchVehicle } from '../types/LaunchVehicle'
import defaultImage from '../assets/default-launch-vehicle.svg'

type Props = {
  vehicle: LaunchVehicle
  authenticated?: boolean
  disabled?: boolean
  onDelete?: (vehicle: LaunchVehicle) => void
  onLike?: (vehicle: LaunchVehicle) => void
}

export function LaunchVehicleCard({ vehicle, authenticated, disabled, onDelete, onLike }: Props) {
  const imageSource = vehicle.imageUrl || defaultImage

  return (
    <Card className="vehicle-card h-100 shadow-sm">
      <Card.Img variant="top" src={imageSource} alt={vehicle.name} className="vehicle-card-image" onError={(event) => { if (event.currentTarget.getAttribute('src') !== defaultImage) event.currentTarget.src = defaultImage }} />
      <Card.Body className="d-flex flex-column">
        <Card.Title>{vehicle.name}</Card.Title>
        <Card.Text>{vehicle.shortDescription}</Card.Text>
        <div className="vehicle-spec">Максимальная полезная нагрузка: <strong>{vehicle.payloadKg.toLocaleString('ru-RU')} кг</strong></div>
        <div className="vehicle-spec">Тяга у земли: <strong>{vehicle.seaLevelThrustKn.toLocaleString('ru-RU')} кН</strong></div>
        <Link className="btn btn-outline-dark mt-3 align-self-start" to={`/launch-vehicles/${vehicle.id}`}>Подробнее</Link>
        <Stack direction="horizontal" gap={2} className="mt-auto pt-3">
          <Button variant={vehicle.liked ? 'danger' : 'outline-danger'} disabled={!authenticated || disabled} onClick={() => onLike?.(vehicle)}>
            ♥ {vehicle.likeCount}
          </Button>
          {authenticated && vehicle.isCreator && (
            <Button variant="outline-dark" className="ms-auto" disabled={disabled} onClick={() => onDelete?.(vehicle)}>
              Удалить
            </Button>
          )}
        </Stack>
      </Card.Body>
    </Card>
  )
}
