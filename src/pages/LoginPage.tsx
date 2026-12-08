import { useState, type FormEvent } from 'react'
import { Alert, Button, Container, Form } from 'react-bootstrap'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { Spinner } from 'react-bootstrap'
import { loginSucceeded } from '../store/authSlice'
import { useAppDispatch } from '../store/hooks'

export function LoginPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const response = await axios.post('/api/users/login', { email, password }, { timeout: 8000 })
      const token = response.data.access_token
      const user = response.data.user
      if (typeof token !== 'string' || !token || !user) throw new Error('Некорректный ответ сервера')
      localStorage.setItem('orbit_jwt', token)
      dispatch(loginSucceeded({ user, token }))
      navigate('/launch-vehicles')
    } catch (e: any) {
      setError(e?.response?.data?.error ?? 'Не удалось выполнить вход')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Container className="page-shell auth-shell">
      <div className="page-heading">
        <p className="eyebrow">АВТОРИЗАЦИЯ</p>
        <h1>Вход</h1>
        <p>Войдите, чтобы добавлять ракеты-носители и управлять своими карточками.</p>
      </div>
      {error && <Alert variant="danger">{error}</Alert>}
      <Form className="mock-form" onSubmit={submit}>
        <Form.Group className="mb-3"><Form.Label>Email</Form.Label><Form.Control type="email" value={email} onChange={(e) => setEmail(e.target.value)} required disabled={busy} /></Form.Group>
        <Form.Group className="mb-3"><Form.Label>Пароль</Form.Label><Form.Control type="password" value={password} onChange={(e) => setPassword(e.target.value)} required disabled={busy} /></Form.Group>
        <Button type="submit" disabled={busy}>{busy ? 'Вход…' : 'Войти'}</Button>
      </Form>
      {busy && <div className="loading-overlay" role="status"><div className="loading-box"><Spinner animation="border" /> Вход…</div></div>}
    </Container>
  )
}
