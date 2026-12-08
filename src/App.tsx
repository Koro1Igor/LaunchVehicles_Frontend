import { useEffect, useRef } from 'react'
import { useAppDispatch, useAppSelector } from './store/hooks'
import { fetchFeed } from './store/launchVehiclesSlice'
import { mockOnly } from './mode'
import { DetailsPage } from './pages/DetailsPage'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { BottomNavbar } from './components/BottomNavbar'
import { LoadingOverlay } from './components/LoadingOverlay'
import { AddPage } from './pages/AddPage'
import { FeedPage } from './pages/FeedPage'
import { LoginPage } from './pages/LoginPage'
import { TilePage } from './pages/TilePage'

export default function App() {
  const dispatch = useAppDispatch()
  const token = useAppSelector(s => s.auth.token)
  const { pathname } = useLocation()
  const previousToken = useRef<string | null | undefined>(undefined)
  // Initialize on application load; refresh on auth change or return to the feed.
  useEffect(() => {
    if (previousToken.current !== token || pathname === '/feed') void dispatch(fetchFeed(undefined))
    previousToken.current = token
  }, [dispatch, token, pathname])
  return (
    <>
      <Routes>
        <Route path="/" element={<Navigate to="/feed" replace />} />
        <Route path="/feed" element={<FeedPage />} />
        <Route path="/launch-vehicles" element={<TilePage />} />
        <Route path="/launch-vehicles/:id" element={<DetailsPage />} />
        <Route path="/add" element={mockOnly ? <Navigate to="/launch-vehicles" replace /> : <AddPage />} />
        <Route path="/login" element={mockOnly ? <Navigate to="/launch-vehicles" replace /> : <LoginPage />} />
      </Routes>
      <LoadingOverlay />
      <BottomNavbar />
    </>
  )
}
