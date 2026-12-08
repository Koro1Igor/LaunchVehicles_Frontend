import { useEffect, useState, type FormEvent } from 'react'
import { Alert, Button, Container, Form } from 'react-bootstrap'
import { Link, useNavigate } from 'react-router-dom'
import { createLaunchVehicleDraft, fetchLaunchVehicleDraft, publishLaunchVehicleDraft, deleteLaunchVehicle } from '../store/launchVehiclesSlice'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import defaultImage from '../assets/default-launch-vehicle.svg'

function usePreview(file: File | null) {
  const [url, setUrl] = useState('')
  useEffect(() => {
    if (!file) { setUrl(''); return }
    const next = URL.createObjectURL(file)
    setUrl(next)
    return () => URL.revokeObjectURL(next)
  }, [file])
  return url
}

export function AddPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const authenticated = useAppSelector(state => state.auth.isAuthenticated)
  const { draft, loading, error } = useAppSelector(state => state.launchVehicles)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [payload, setPayload] = useState('')
  const [thrust, setThrust] = useState('')
  const [image, setImage] = useState<File | null>(null)
  const [video, setVideo] = useState<File | null>(null)
  const imagePreview = usePreview(image)
  const videoPreview = usePreview(video)

  useEffect(() => { if (authenticated) void dispatch(fetchLaunchVehicleDraft()) }, [dispatch, authenticated])

  async function create(event: FormEvent) {
    event.preventDefault()
    if (!authenticated || loading || !image || !video || !name.trim()) return
    const result = await dispatch(createLaunchVehicleDraft({ name: name.trim(), image, video }))
    if (createLaunchVehicleDraft.fulfilled.match(result)) {
      setImage(null); setVideo(null)
      void dispatch(fetchLaunchVehicleDraft())
    }
  }
  async function publish(event: FormEvent) {
    event.preventDefault()
    if (!authenticated || loading || !draft) return
    const result = await dispatch(publishLaunchVehicleDraft({ short_description: description.trim(), payload_kg: Number(payload), sea_level_thrust_kn: Number(thrust) }))
    if (publishLaunchVehicleDraft.fulfilled.match(result)) navigate('/launch-vehicles')
  }

  return <Container
  className="page-shell add-shell"
  style={{
    width: '100%',
    maxWidth: '640px',
    marginLeft: 'auto',
    marginRight: 'auto',
    paddingLeft: '16px',
    paddingRight: '16px',
    boxSizing: 'border-box'
  }}
>
    <div className="page-heading"><p className="eyebrow">Добавление</p><h1>Новая ракета-носитель</h1></div>
    {!authenticated && <Alert>Для добавления необходимо <Link to="/login">войти</Link>.</Alert>}
    {authenticated && error && <Alert variant="danger">{error} <button type="button" className="text-action" disabled={loading} onClick={() => void dispatch(fetchLaunchVehicleDraft())}>Проверить черновик</button></Alert>}
    {authenticated && draft ? <Form className="mock-form" onSubmit={publish}>
      <p className="eyebrow">Этап 2 / 2</p><h2>Публикация черновика</h2>
      <h3>{draft.name}</h3>
      <img className="media-preview" src={draft.imageUrl || defaultImage} alt={draft.name} onError={e => { if(e.currentTarget.getAttribute('src') !== defaultImage) e.currentTarget.src = defaultImage }} />
      {draft.videoUrl && <video className="media-preview" controls muted playsInline src={draft.videoUrl} />}
      <Form.Group className="mb-3"><Form.Label>Краткое описание</Form.Label><Form.Control as="textarea" rows={3} maxLength={500} required value={description} onChange={e => setDescription(e.target.value)} disabled={loading} /></Form.Group>
      <Form.Group className="mb-3"><Form.Label>Максимальная полезная нагрузка, кг</Form.Label><Form.Control type="number" min={0} step={1} required value={payload} onChange={e => setPayload(e.target.value)} disabled={loading} /></Form.Group>
      <Form.Group className="mb-3"><Form.Label>Тяга у земли, кН</Form.Label><Form.Control type="number" min={0} step={1} required value={thrust} onChange={e => setThrust(e.target.value)} disabled={loading} /></Form.Group>
      <div className="d-flex gap-2 flex-wrap"><Button type="submit" disabled={loading || !description.trim() || payload === '' || thrust === ''}>Опубликовать</Button><Button type="button" disabled={loading} onClick={() => { if (window.confirm('Удалить текущий черновик?')) void dispatch(deleteLaunchVehicle(draft.id)) }}>Удалить черновик</Button></div>
    </Form> : <Form className="mock-form" onSubmit={create}>
      <p className="eyebrow">Этап 1 / 2</p><h2>Создание черновика</h2>
      <Form.Group className="mb-3"><Form.Label>Название</Form.Label><Form.Control maxLength={120} required value={name} onChange={e => setName(e.target.value)} disabled={!authenticated || loading} /></Form.Group>
      <Form.Group className="mb-3"><Form.Label>Изображение</Form.Label><img className="media-preview" src={imagePreview || defaultImage} alt="Предпросмотр изображения" /><Form.Control type="file" accept="image/*" required onChange={e => setImage((e.target as HTMLInputElement).files?.[0] ?? null)} disabled={!authenticated || loading} /></Form.Group>
      <Form.Group className="mb-3"><Form.Label>Видео</Form.Label>{videoPreview && <video key={videoPreview} className="media-preview" src={videoPreview} controls muted playsInline />}<Form.Control type="file" accept="video/*" required onChange={e => setVideo((e.target as HTMLInputElement).files?.[0] ?? null)} disabled={!authenticated || loading} /></Form.Group>
      <Button type="submit" disabled={!authenticated || loading || !image || !video || !name.trim()}>Далее</Button>
    </Form>}
  </Container>
}
