import { Buffer } from 'node:buffer'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig, loadEnv, type Plugin } from 'vite'

const MAKS_BODY_DEV_BYTE = 1_500_000

function apiKirimResepDevPlugin(mode: string): Plugin {
  return {
    name: 'dapur-celebes-api-kirim-resep-dev',
    apply: 'serve',
    configureServer(server) {
      if (process.env.NETLIFY === 'true') return

      const kunciEnvDariFile = new Set<string>()
      const muatEnvLokal = () => {
        const env = loadEnv(mode, process.cwd(), '')
        for (const [kunci, nilai] of Object.entries(env)) {
          if (process.env[kunci] === undefined || kunciEnvDariFile.has(kunci)) {
            process.env[kunci] = nilai
            kunciEnvDariFile.add(kunci)
          }
        }
        process.env.KONTRIBUSI_MODE_DEV_LOKAL = '1'

        const alamat = server.httpServer?.address()
        if (alamat && typeof alamat === 'object') {
          if (!process.env.URL) {
            process.env.URL = `http://localhost:${alamat.port}`
          }
          if (!process.env.DEPLOY_URL) {
            process.env.DEPLOY_URL = `http://127.0.0.1:${alamat.port}`
          }
        }
      }

      server.middlewares.use('/api/kirim-resep', async (req, res, next) => {
        const subPath = req.url ?? ''
        if (
          subPath !== '' &&
          subPath !== '/' &&
          !subPath.startsWith('?') &&
          !subPath.startsWith('/?')
        ) {
          next()
          return
        }

        try {
          muatEnvLokal()

          const method = (req.method ?? 'GET').toUpperCase()
          const chunks: Buffer[] = []
          let totalByte = 0

          if (method !== 'GET' && method !== 'HEAD') {
            for await (const chunk of req) {
              const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
              totalByte += buf.length
              if (totalByte > MAKS_BODY_DEV_BYTE) {
                res.statusCode = 413
                res.setHeader('Content-Type', 'application/json; charset=utf-8')
                res.setHeader('Cache-Control', 'no-store')
                res.end(
                  JSON.stringify({
                    ok: false,
                    pesan: 'Ukuran data kiriman terlalu besar.',
                  })
                )
                return
              }
              chunks.push(buf)
            }
          }

          const headers = new Headers()
          for (const [kunci, nilai] of Object.entries(req.headers)) {
            if (Array.isArray(nilai)) {
              for (const item of nilai) headers.append(kunci, item)
            } else if (typeof nilai === 'string') {
              headers.set(kunci, nilai)
            }
          }

          const host = req.headers.host || 'localhost:5173'
          const urlLengkap = new URL(
            req.originalUrl || '/api/kirim-resep',
            `http://${host}`
          ).toString()

          const body =
            method === 'GET' || method === 'HEAD'
              ? undefined
              : new Uint8Array(Buffer.concat(chunks))

          const webReq = new Request(urlLengkap, {
            method,
            headers,
            body,
          })

          const mod = (await server.ssrLoadModule(
            '/netlify/functions/kirim-resep.mts'
          )) as {
            default: (
              request: Request,
              context: { ip: string }
            ) => Promise<Response>
          }

          const webRes = await mod.default(webReq, {
            ip: req.socket.remoteAddress || '127.0.0.1',
          })

          res.statusCode = webRes.status
          webRes.headers.forEach((nilai, kunci) => {
            res.setHeader(kunci, nilai)
          })
          const bodyRes = Buffer.from(await webRes.arrayBuffer())
          res.end(bodyRes)
        } catch (err) {
          console.error('[vite-dev] Gagal menjalankan /api/kirim-resep:', err)
          if (!res.headersSent) {
            res.statusCode = 500
            res.setHeader('Content-Type', 'application/json; charset=utf-8')
            res.setHeader('Cache-Control', 'no-store')
            res.end(
              JSON.stringify({
                ok: false,
                pesan: 'Terjadi kesalahan pada server lokal.',
              })
            )
          }
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  plugins: [
    apiKirimResepDevPlugin(mode),
    tailwindcss(),
    react(),
    babel({ presets: [reactCompilerPreset()] }),
  ],
}))
