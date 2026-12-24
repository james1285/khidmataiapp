import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { scanHandler } from './server/scan.js'

// Serves /api/scan next to the app. The key stays here and is never bundled.
function scanApi(env) {
  const handler = scanHandler({ key: env.GEMINI_API_KEY?.trim(), model: env.GEMINI_MODEL?.trim() || undefined })
  const mount = (server) => { server.middlewares.use('/api/scan', handler) }
  return { name: 'khidmat-scan-api', configureServer: mount, configurePreviewServer: mount }
}

// `npm run build` produces one self-contained dist/index.html that runs offline.
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), viteSingleFile(), scanApi(loadEnv(mode, process.cwd(), 'GEMINI_'))],
  build: { assetsInlineLimit: 100_000_000 },
}))
