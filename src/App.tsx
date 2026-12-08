import { mockOnly } from './mode'
import { DetailsPage } from './pages/DetailsPage'
import { Navigate, Route, Routes } from 'react-router-dom'
import { BottomNavbar } from './components/BottomNavbar'
import { LoadingOverlay } from './components/LoadingOverlay'
import { AddPage } from './pages/AddPage'
import { FeedPage } from './pages/FeedPage'
import { LoginPage } from './pages/LoginPage'
import { TilePage } from './pages/TilePage'

export default function App() {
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
