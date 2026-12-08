# ЛР7 — адаптивность, PWA, Pages, HTTPS

## Локальная версия
`npm ci`, `npm run generate:api`, `npm run build`, `npm run dev`. Go: порт 8080, MinIO: 9000. Vite: 5173, прокси `/api` и `/s3`. Для проверки реального API запустить Go и Docker.

## Pages
В GitHub: Settings → Pages → Build and deployment → Source: GitHub Actions. Ветка lab7: push запускает `.github/workflows/deploy.yml`. Сборка `npm run build:pages` использует исключительно mock, HashRouter и базовый путь `/LaunchVehicles_Frontend/`. Вход/добавление скрыты и недоступны в этом режиме. URL: https://koro1igor.github.io/LaunchVehicles_Frontend/ (после успешного deployment). Safari → Поделиться → На экран «Домой». Service Worker кеширует сборку и медиа, поддерживает Range для видео.

## HTTPS в локальной сети (Mac + iPhone)
Оба устройства в одной Wi-Fi сети. `ipconfig getifaddr en0` (если пусто — проверить интерфейс Wi-Fi). Записать LAN IP. В корне фронтенда:

```sh
brew install mkcert
mkcert -install
mkdir -p certs
IP=$(ipconfig getifaddr en0)
mkcert -cert-file certs/local.pem -key-file certs/local-key.pem "$IP" localhost 127.0.0.1
npm run dev:https
```

Остановить прежний Vite перед запуском. На iPhone передать только публичный `rootCA.pem` из каталога `mkcert -CAROOT` (при необходимости копию с расширением `.cer`). Установить профиль в настройках iOS, затем Основные → Об этом устройстве → Доверие сертификатам → включить полное доверие этому CA. НЕ передавать rootCA-key.pem или local-key.pem, не коммитить certs. На iPhone открыть `https://<IP>:5173/`; разрешить входящие подключения Node.js при запросе macOS. Если IP сменится, выпустить новый сертификат. После демонстрации можно удалить CA с телефона. Сертификаты генерируются на ноутбуке, не входят в ZIP.

## Скриншоты
1. Pages в Safari на iPhone. 2. Добавление PWA на экран «Домой». 3. Запуск PWA. 4. Плитка с фильтром (например 10000 кг). 5. Подробнее по одной из оставшихся ракет. 6. Назад к плитке — прежний фильтр. 7. DevTools responsive, изменить ширину через границу 768px. 8. Локальный URL по IP. 9. Вход. 10. Лента с API. 11. Плитка с API. 12. Добавление с API. 13. Команды mkcert и настройки TLS в vite.config.mjs (без содержимого ключей). 14. HTTPS в браузере телефона, без ошибки доверия. 15. styles.css: 2 колонки, 220px, gap 20px и 1 колонка, 180px, gap 12px. 16. FeedPage.tsx: 760px и мобильная ширина, размеры кнопок. 17. styles.css/AddPage.tsx: ширина формы и мобильные отступы.

## Контрольные вопросы
Flux — однонаправленный поток данных: UI → action → dispatcher/store → UI. Redux: dispatch(action) передаёт действие; reducer вычисляет новое состояние; store хранит состояние, подписчики обновляют UI. PWA — веб-приложение с manifest и Service Worker, устанавливается из браузера; Tauri — приложение с системным WebView и нативной частью Rust; нативные приложения используют SDK ОС. Pages — статический хостинг GitHub, не запускает Go, Node API или БД.

## Ограничения проверки
Установка npm-зависимостей в среде подготовки не завершилась; сборку и проверку на iPhone выполнить локально. Методичка кафедры недоступна для чтения; реализация основана на тексте задания. Порог 768px выбран как проектное решение. Backend не изменялся.
