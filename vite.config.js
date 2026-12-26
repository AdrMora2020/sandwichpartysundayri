import { fileURLToPath } from 'node:url'
import { createServer, defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// ANSI colors so the terminal feedback reads like uvicorn's
const c = {
  reset: '\x1b[0m', dim: '\x1b[2m', cyan: '\x1b[36m',
  green: '\x1b[32m', yellow: '\x1b[33m', red: '\x1b[31m', gray: '\x1b[90m',
}
const statusColor = (s) => (s >= 500 ? c.red : s >= 400 ? c.yellow : s >= 300 ? c.cyan : c.green)

// Logs every request like uvicorn:  INFO:  127.0.0.1 - "GET /path HTTP/1.1" 200 OK  (3ms)
function uvicornStyleLogger() {
  return {
    name: 'uvicorn-style-logger',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const start = Date.now()
        res.on('finish', () => {
          const ms = Date.now() - start
          const ip = (req.socket && req.socket.remoteAddress) || '127.0.0.1'
          const sc = statusColor(res.statusCode)
          const reason = res.statusMessage || ''
          // skip noisy HMR ping/websocket internals
          if (req.url && req.url.startsWith('/@vite/')) return
          console.log(
            `${c.green}INFO${c.reset}:     ${c.gray}${ip}${c.reset} - ` +
            `"${c.cyan}${req.method} ${req.url}${c.reset} HTTP/1.1" ` +
            `${sc}${res.statusCode} ${reason}${c.reset} ${c.dim}(${ms}ms)${c.reset}`
          )
        })
        next()
      })
    },
  }
}

// Runs the Vercel function in api/contact.js during `npm run dev` and `npm run preview`,
// with the same req.body / res.status / res.json helpers Vercel adds. Keys come from .env.local.
function localApi(env) {
  const use = (server) => {
    for (const k of ['RESEND_API_KEY', 'CONTACT_TO', 'CONTACT_FROM']) if (env[k]) process.env[k] ??= env[k]
    server.middlewares.use('/api/contact', async (req, res) => {
      let raw = ''
      for await (const chunk of req) { raw += chunk; if (raw.length > 50_000) break }
      try { req.body = JSON.parse(raw) } catch { req.body = null }
      res.status = (code) => { res.statusCode = code; return res }
      res.json = (data) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(data)); return res }
      const { default: handler } = await import('./api/contact.js')
      await handler(req, res)
    })
  }
  return { name: 'local-api', configureServer: use, configurePreviewServer: use }
}

// After a build, writes the finished page into each HTML file, with its styles, so it can
// show before any JavaScript arrives. Nothing to maintain: it draws the same components.
function prerender() {
  return {
    name: 'prerender',
    apply: 'build',
    enforce: 'post',
    async generateBundle(_, bundle) {
      const files = Object.values(bundle)
      const vite = await createServer({
        configFile: false, mode: 'production', logLevel: 'error', plugins: [react()], css: { postcss: {} },
        appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true },
      })
      try {
        const { render } = await vite.ssrLoadModule('/src/prerender.jsx')
        for (const file of files.filter((f) => f.fileName.endsWith('.html'))) {
          file.source = file.source
            .replace(/<link rel="stylesheet"[^>]*href="\/(assets\/[^"]+\.css)"[^>]*>/, (_tag, css) => `<style>${bundle[css].source.trim()}</style>`)
            .replace(/(<div id="root"(?: data-page="(\w+)")?>)(<\/div>)/, (_div, open, page, close) => open + render(page) + close)
          if (!file.source.includes('<h1')) this.error(`${file.fileName} came out empty`)
        }
        for (const file of files) if (file.fileName.endsWith('.css')) delete bundle[file.fileName] // it is in the pages now
      } finally {
        await vite.close()
      }
    },
  }
}

const page = (file) => fileURLToPath(new URL(file, import.meta.url))

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), uvicornStyleLogger(), localApi(loadEnv(mode, process.cwd(), '')), prerender()],
  // Keeps the parent folder's Tailwind config out, so local builds match Vercel's.
  css: { postcss: {} },
  build: {
    rollupOptions: { input: { main: page('./index.html'), privacy: page('./privacy.html'), terms: page('./terms.html') } },
  },
  server: {
    host: true,
    port: 5173,
  },
}))
