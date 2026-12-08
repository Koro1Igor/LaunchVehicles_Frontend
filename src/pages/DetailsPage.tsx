import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Alert, Container } from 'react-bootstrap'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { fetchFeed } from '../store/launchVehiclesSlice'
import defaultImage from '../assets/default-launch-vehicle.svg'

export function DetailsPage() {
  const id = Number(useParams().id)
  const dispatch = useAppDispatch()
  const { items, feedItem, detailItem, error } = useAppSelector(s => s.launchVehicles)
  const vehicle = items.find(v => v.id === id) ?? (feedItem?.id === id ? feedItem : null) ?? (detailItem?.id === id ? detailItem : null)
  useEffect(() => {
    if (!vehicle && Number.isSafeInteger(id) && id > 0) void dispatch(fetchFeed({ id }))
  }, [dispatch, id, vehicle])
  return <Container className="page-shell details-shell">
    <Link className="btn btn-outline-dark mb-4" to="/launch-vehicles">← Назад к плитке</Link>
    {error && <Alert variant="danger">{error}</Alert>}
    {vehicle ? <article className="mock-form details-card">
      <h1>{vehicle.name}</h1>
      <img className="media-preview" src={vehicle.imageUrl || defaultImage} alt={vehicle.name} onError={e => { if (e.currentTarget.getAttribute('src') !== defaultImage) e.currentTarget.src = defaultImage }} />
      <p>{vehicle.shortDescription}</p>
      <p>Максимальная полезная нагрузка: {vehicle.payloadKg.toLocaleString('ru-RU')} кг</p>
      <p>Тяга у земли: {vehicle.seaLevelThrustKn.toLocaleString('ru-RU')} кН</p>
      {vehicle.videoUrl && <video className="media-preview" controls playsInline src={vehicle.videoUrl} />}
    </article> : !error && <p>Загрузка информации о ракете…</p>}
  </Container>
}
