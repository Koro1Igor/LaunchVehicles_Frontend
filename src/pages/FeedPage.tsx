import { useEffect, useState } from 'react'
import defaultImage from '../assets/default-launch-vehicle.svg'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { fetchFeed, toggleLaunchVehicleLike } from '../store/launchVehiclesSlice'

function FeedMedia({ videoUrl, poster }: { videoUrl: string; poster: string }) {
  const [failed, setFailed] = useState(false)
  if (!videoUrl || failed) return <img className="orbit-feed-media" src={poster} alt="Ракета-носитель" onError={e => { if (e.currentTarget.getAttribute('src') !== defaultImage) e.currentTarget.src = defaultImage }} />
  return <video className="orbit-feed-media" src={videoUrl} poster={poster} autoPlay loop muted playsInline onError={() => setFailed(true)} />
}

const styles = `
.orbit-feed { position:fixed; inset:0 0 calc(var(--nav-height) + var(--safe-bottom)); background:#000; color:#fff; overflow:hidden; display:flex; justify-content:center; }
.orbit-feed-frame { position:relative; width:100%; max-width:760px; height:100%; overflow:hidden; isolation:isolate; background:#000; }
.orbit-feed-media { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; object-position:center; }
.orbit-feed-shade { position:absolute; inset:0; background:linear-gradient(to bottom,transparent 25%,rgba(0,0,0,.12) 40%,rgba(0,0,0,.72) 78%,rgba(0,0,0,.96) 100%); pointer-events:none; }
.orbit-feed-info { position:absolute; left:24px; right:84px; bottom:82px; max-height:72%; overflow-y:auto; scrollbar-width:thin; }
.orbit-feed-info h1 { font-size:clamp(25px,4vw,36px); font-weight:800; text-transform:uppercase; margin:0 0 14px; color:#fff; }
.orbit-feed-spec { display:flex; flex-wrap:wrap; gap:4px 10px; align-items:baseline; margin:0 0 8px; }
.orbit-feed-spec span { color:#a3a3a3; text-transform:uppercase; letter-spacing:.06em; font-size:13px; font-weight:600; }
.orbit-feed-spec strong { color:#fff; font-size:16px; }
.orbit-feed-description { color:#a3a3a3; margin:14px 0 4px; line-height:1.45; overflow-wrap:anywhere; }
.orbit-feed-description.collapsed { display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden; }
.orbit-feed-more { color:#fff; border:0; background:transparent; padding:4px 0; font-weight:700; }
.orbit-feed-like { position:absolute; right:24px; bottom:calc(82px + 25%); display:flex; flex-direction:column; align-items:center; gap:6px; font-weight:600; }
.orbit-feed-action { color:#fff; background:rgba(0,0,0,.25); border:1px solid #fff; font-weight:700; transition:background .15s,color .15s; }
.orbit-feed-action:hover:not(:disabled) { background:#fff; color:#000; }
.orbit-feed-action:disabled { opacity:.55; cursor:not-allowed; }
.orbit-feed-heart { border-radius:50%; width:48px; height:48px; display:grid; place-items:center; padding:0; }
.orbit-feed-next { position:absolute; right:24px; bottom:16px; border-radius:0; padding:12px 18px; text-transform:uppercase; letter-spacing:.08em; }
.orbit-feed-error { position:absolute; top:12px; left:12px; right:12px; padding:12px; background:#000e; border:1px solid #888; z-index:2; }
@media (max-width:767px) {
  .orbit-feed-frame { max-width:none; }
  .orbit-feed-info { left:12px; right:64px; bottom:68px; max-height:58%; }
  .orbit-feed-info h1 { font-size:25px; margin-bottom:8px; }
  .orbit-feed-spec span { font-size:11px; }
  .orbit-feed-spec strong { font-size:14px; }
  .orbit-feed-description { font-size:14px; }
  .orbit-feed-like { right:10px; bottom:36%; }
  .orbit-feed-heart { width:42px; height:42px; }
  .orbit-feed-next { right:12px; bottom:10px; padding:10px 12px; }
}
`

export function FeedPage() {
  const dispatch = useAppDispatch()
  const { feedItem: vehicle, loading, error } = useAppSelector(state => state.launchVehicles)
  const authenticated = useAppSelector(state => state.auth.isAuthenticated)
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    setExpanded(false)
    if (vehicle) document.title = `${vehicle.name} — Orbit`
  }, [vehicle?.id, vehicle?.name])

  return (
    <main className="orbit-feed">
      <style>{styles}</style>
      <section className="orbit-feed-frame" aria-label="Лента ракет-носителей">
        {vehicle && <>
          <FeedMedia key={`${vehicle.id}:${vehicle.videoUrl}:${vehicle.imageUrl}`} videoUrl={vehicle.videoUrl} poster={vehicle.imageUrl || defaultImage} />
          <div className="orbit-feed-shade" />
          <div className="orbit-feed-info">
            <h1>{vehicle.name}</h1>
            {vehicle.feedPosition !== undefined && <p className="orbit-feed-spec"><span>Набор {vehicle.feedBatch} · Карточка {vehicle.feedPosition} / {vehicle.feedCount}</span></p>}
            <p className="orbit-feed-spec"><span>Полезная нагрузка</span><strong>{vehicle.payloadKg.toLocaleString('ru-RU')} кг</strong></p>
            <p className="orbit-feed-spec"><span>Тяга у земли</span><strong>{vehicle.seaLevelThrustKn.toLocaleString('ru-RU')} кН</strong></p>
            {vehicle.shortDescription && <>
              <p className={`orbit-feed-description ${expanded ? '' : 'collapsed'}`}>{vehicle.shortDescription}</p>
              <button type="button" className="orbit-feed-more" disabled={loading} aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>{expanded ? 'Свернуть' : 'Больше'}</button>
            </>}
          </div>
          <div className="orbit-feed-like">
            <button type="button" className="orbit-feed-action orbit-feed-heart" aria-label={vehicle.liked ? 'Убрать лайк' : 'Поставить лайк'} aria-pressed={Boolean(vehicle.liked)} disabled={!authenticated || loading} onClick={() => void dispatch(toggleLaunchVehicleLike(vehicle))}>
              <svg width="25" height="25" viewBox="0 0 24 24" fill={vehicle.liked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8Z" /></svg>
            </button>
            <span>{vehicle.likeCount}</span>
          </div>
          <button type="button" className="orbit-feed-action orbit-feed-next" disabled={loading} onClick={() => void dispatch(fetchFeed({ id: vehicle.id, next: true }))}>Следующий →</button>
        </>}
        {error && <div className="orbit-feed-error" role="alert">{error}</div>}
        {!vehicle && !loading && !error && <p style={{ padding: 24 }}>Нет ракет для отображения.</p>}
      </section>
    </main>
  )
}
