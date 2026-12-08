import { Spinner } from 'react-bootstrap'
import { useAppSelector } from '../store/hooks'

export function LoadingOverlay() {
  const loading = useAppSelector((state) => state.launchVehicles.loading)
  if (!loading) return null
  return (
    <div className="loading-overlay" aria-live="polite">
      <div className="loading-box">
        <Spinner animation="border" />
        <span>Выполняется запрос…</span>
      </div>
    </div>
  )
}
