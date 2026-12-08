import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

export default defineConfig(({ mode }) => {
  const pages = mode === 'pages'
  const base = pages ? '/LaunchVehicles_Frontend/' : '/'
  const https = mode === 'https' ? {
    key: readFileSync('certs/local-key.pem'),
    cert: readFileSync('certs/local.pem'),
  } : undefined
  return {
    base,
    plugins: [react(), {
      name: 'orbit-pwa',
      apply: 'build',
      generateBundle(_, bundle) {
        if (!pages) return
        const files = [...Object.keys(bundle), 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png']
        const revisionHash = createHash('sha256').update(files.join('|'))
        for (const name of ['manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png']) revisionHash.update(readFileSync(`public/${name}`))
        revisionHash.update(readFileSync('index.html')).update(readFileSync('scripts/sw-template.js'))
        const revision = revisionHash.digest('hex').slice(0, 16)
        const template = readFileSync('scripts/sw-template.js', 'utf8')
        this.emitFile({ type: 'asset', fileName: 'sw.js', source: template.replace('__CACHE_NAME__', `orbit-pages-${revision}`).replace('__ASSETS__', JSON.stringify([...new Set(files)])) })
      },
    }],
    server: {
      host: '0.0.0.0', port: 5173, strictPort: true, https,
      proxy: {
        '/api': { target: 'http://127.0.0.1:8080', changeOrigin: true },
        '/s3': { target: 'http://127.0.0.1:9000', changeOrigin: true, rewrite: path => path.replace(/^\/s3/, '') },
      },
    },
  }
})
