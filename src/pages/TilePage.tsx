import { useEffect } from 'react'
import { Alert, Container } from 'react-bootstrap'
import { LaunchVehicleCard } from '../components/LaunchVehicleCard'
import { PayloadFilter } from '../components/PayloadFilter'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { setMinPayload } from '../store/filterSlice'
import { deleteLaunchVehicle, fetchLaunchVehicles, toggleLaunchVehicleLike } from '../store/launchVehiclesSlice'

export function TilePage() {
  const dispatch = useAppDispatch()
  const minPayload = useAppSelector((state) => state.filter.minPayload)
  const { items, loading, error } = useAppSelector((state) => state.launchVehicles)
  const authenticated = useAppSelector((state) => state.auth.isAuthenticated)

  useEffect(() => { void dispatch(fetchLaunchVehicles()) }, [dispatch, minPayload, authenticated])

  return (
    <Container className="page-shell">
      <div className="page-heading">
        <p className="eyebrow">КАТАЛОГ</p>
        <h1>Ракеты-носители</h1>
        <p>Каталог ракет-носителей для выведения спутников на орбиту.</p>
      </div>
      {error && <Alert variant="danger">{error}</Alert>}
      <PayloadFilter disabled={loading} minPayload={minPayload} onChange={(value) => dispatch(setMinPayload(value))} />
      {!loading && !error && items.length === 0 && <p>Ракеты-носители не найдены.</p>}
      <div className="vehicle-grid">
        {items.map((vehicle) => (
          <div key={vehicle.id} className="vehicle-grid-item">
            <LaunchVehicleCard
              vehicle={vehicle}
              authenticated={authenticated}
              disabled={loading}
              onDelete={(v) => void dispatch(deleteLaunchVehicle(v.id))}
              onLike={(v) => void dispatch(toggleLaunchVehicleLike(v))}
            />
          </div>
        ))}
      </div>
    </Container>
  )
}
