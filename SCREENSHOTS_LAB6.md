# ЛР6 — порядок скриншотов

1. Feed с mock, backend выключен.
2. Tile с mock, backend выключен.
3. Feed с backend.
4. Tile с backend.
5. Add с backend: этап 1 и этап 2 (два кадра при необходимости).
6. Login с backend.
7. Запись в PostgreSQL/Adminer до изменения.
8. Изменение из БД видно во фронтенде.
9. Redux DevTools после F5: auth = guest; Application → Local Storage: `orbit_jwt` остался.
10. Postman: JWT из Local Storage, GET `/api/launch-vehicles`, у своей ракеты-носителя `is_creator: 1`.
11. `src/store/store.ts` + slices.
12. `src/generated/launchVehiclesApi.ts` после `npm run generate:api` — Axios.
13. `launchVehiclesSlice.ts`: thunk вызывает `launchVehiclesApi`.
14. Тематические имена API: `getLaunchVehicles`, `createLaunchVehicle`, `deleteLaunchVehicle`, `setLaunchVehicleLike`.
15. Network: запрос `/api/...` идёт через Vite proxy.
16. Network: `/s3/...` и имена объектов MinIO.
