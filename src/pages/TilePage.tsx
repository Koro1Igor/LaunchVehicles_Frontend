import { useEffect } from 'react'
import { Alert, Button, Container } from 'react-bootstrap'
import { LaunchVehicleCard } from '../components/LaunchVehicleCard'
import { PayloadFilter } from '../components/PayloadFilter'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { setMinPayload, setPage } from '../store/filterSlice'
import { deleteLaunchVehicle, fetchLaunchVehicles, toggleLaunchVehicleLike } from '../store/launchVehiclesSlice'

export function TilePage() {
  const dispatch = useAppDispatch()
  const minPayload = useAppSelector((state) => state.filter.minPayload)
  const page = useAppSelector(state => state.filter.page)
  const { items, loading, error, total, totalPages, queryMs, requestMs, source } = useAppSelector((state) => state.launchVehicles)
  const authenticated = useAppSelector((state) => state.auth.isAuthenticated)

  useEffect(() => { void dispatch(fetchLaunchVehicles()) }, [dispatch, minPayload, page, authenticated])

  const navigatePage = (n: number) => { dispatch(setPage(n)); window.scrollTo({ top: 0, behavior: 'auto' }) }
  const pagination = totalPages > 0 && <nav className="catalog-pagination" aria-label="Страницы каталога">
        <button disabled={loading || page <= 1} onClick={() => navigatePage(1)}>«</button>
        <button disabled={loading || page <= 1} onClick={() => navigatePage(page-1)}>Назад</button>
        <span>Страница {page} / {totalPages}</span>
        <button disabled={loading || page >= totalPages} onClick={() => navigatePage(page+1)}>Вперёд</button>
        <button disabled={loading || page >= totalPages} onClick={() => navigatePage(totalPages)}>»</button>
      </nav>
  return (
    <Container className="page-shell">
      <div className="page-heading">
        <p className="eyebrow">КАТАЛОГ</p>
        <h1>Ракеты-носители</h1>
        <p>Каталог ракет-носителей для выведения спутников на орбиту.</p>
      </div>
      {error && <Alert variant="danger">{error}</Alert>}
      <PayloadFilter disabled={loading} minPayload={minPayload} onChange={(value) => dispatch(setMinPayload(value))} />
      <Button className="mb-2" disabled={loading} onClick={() => void dispatch(fetchLaunchVehicles())}>Обновить выборку</Button>
      <p className="pagination-info">{source === 'api' ? 'PostgreSQL / API' : 'Mock'} · Найдено: {total.toLocaleString('ru-RU')} · На странице: {items.length} {queryMs !== null && <>· Выборка с лайками: {queryMs.toFixed(3)} мс · HTTP: {requestMs?.toFixed(1)} мс</>}</p>
      {pagination}
      {!loading && !error && items.length === 0 && <p>Ракеты-носители не найдены.</p>}
      <div className="vehicle-grid">
        {items.map((vehicle) => (
          <div key={vehicle.id} className="vehicle-grid-item">
            <LaunchVehicleCard
              vehicle={vehicle}
              authenticated={authenticated}
              disabled={loading}
              onDelete={(v) => { void dispatch(deleteLaunchVehicle(v.id)).then(result => { if (deleteLaunchVehicle.fulfilled.match(result)) void dispatch(fetchLaunchVehicles()) }) }}
              onLike={(v) => void dispatch(toggleLaunchVehicleLike(v))}
            />
          </div>
        ))}
      </div>
      {pagination}
    </Container>
  )
}
