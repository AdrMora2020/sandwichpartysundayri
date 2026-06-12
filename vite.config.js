import { defineConfig } from 'vite'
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

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), uvicornStyleLogger()],
  server: {
    host: true,
    port: 5173,
  },
})
