import { mockOnly } from '../mode'
import { useState } from 'react'
import { Nav, Navbar, Spinner } from 'react-bootstrap'
import { NavLink, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { clearDraft } from '../store/launchVehiclesSlice'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { loggedOut } from '../store/authSlice'
import { resetFilter } from '../store/filterSlice'

export function BottomNavbar() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { isAuthenticated, token } = useAppSelector((state) => state.auth)
  const loading = useAppSelector((state) => state.launchVehicles.loading)

  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function logout() {
    setBusy(true)
    setError('')
    try {
      if (token) await axios.post('/api/users/logout', undefined, { headers: { Authorization: `Bearer ${token}` }, timeout: 8000 })
      
      localStorage.removeItem('orbit_jwt')
      dispatch(loggedOut())
      dispatch(resetFilter())
      dispatch(clearDraft())
      navigate('/feed')
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        localStorage.removeItem('orbit_jwt'); dispatch(loggedOut()); dispatch(resetFilter()); dispatch(clearDraft()); navigate('/feed')
      } else setError('Не удалось выполнить выход. Повторите запрос.')
    } finally { setBusy(false) }
  }

  return (
    <>
    {busy && <div className="loading-overlay" role="status"><div className="loading-box"><Spinner animation="border" /> Выход…</div></div>}
    {error && <div className="nav-error" role="alert">{error}</div>}
    <Navbar fixed="bottom" className="bottom-nav">
      <Nav className="w-100 d-flex justify-content-around">
        <Nav.Link as={NavLink} to="/feed" disabled={loading || busy}>Лента</Nav.Link>
        {!mockOnly && <Nav.Link as={NavLink} to="/add" disabled={loading || busy}>Добавление</Nav.Link>}
        <Nav.Link as={NavLink} to="/launch-vehicles" disabled={loading || busy}>Плитка</Nav.Link>
        {!mockOnly && (isAuthenticated ? (
          <Nav.Link as="button" onClick={logout} disabled={loading || busy}>Выход</Nav.Link>
        ) : (
          <Nav.Link as={NavLink} to="/login" disabled={loading || busy}>Вход</Nav.Link>
        ))}
      </Nav>
    </Navbar>
    </>
  )
}
