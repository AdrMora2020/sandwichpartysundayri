// Minimal production server for Railway.
// Serves the built Vite app from /dist and SPA-falls-back to index.html.
// (No external deps — uses Node's built-in http + fs so the image stays tiny.)
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { join, extname } from 'node:path'
import { fileURLToPath } from 'node:url'

const DIST = join(fileURLToPath(new URL('.', import.meta.url)), 'dist')
const PORT = process.env.PORT || 3000

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
}

async function send(res, filePath) {
  const body = await readFile(filePath)
  const type = TYPES[extname(filePath)] || 'application/octet-stream'
  const cache = filePath.includes('/assets/')
    ? 'public, max-age=31536000, immutable'
    : 'no-cache'
  res.writeHead(200, { 'Content-Type': type, 'Cache-Control': cache })
  res.end(body)
}

createServer(async (req, res) => {
  try {
    const url = decodeURIComponent((req.url || '/').split('?')[0])
    const target = join(DIST, url === '/' ? 'index.html' : url)
    if (!target.startsWith(DIST)) { res.writeHead(403).end('Forbidden'); return }
    try {
      const s = await stat(target)
      if (s.isFile()) return await send(res, target)
    } catch { /* fall through to SPA index */ }
    await send(res, join(DIST, 'index.html'))
  } catch {
    res.writeHead(500).end('Server error')
  }
}).listen(PORT, () => console.log(`SPS running on :${PORT}`))
