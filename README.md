# Sandwich Party Sunday

Scroll-driven landing page for the Rhode Island nonprofit **Sandwich Party Sunday (SPS)**.
The PB&J heart logo cracks open as you scroll, revealing the mission, quote, sponsors and more.

Built with **Vite + React + Framer Motion**. Deploys to **Railway**, fronted by **Cloudflare**.

## Run locally

```bash
npm install
npm run dev
```

Then open the printed URL (default http://localhost:5173).

## Production build (what Railway runs)

```bash
npm run build      # outputs to /dist
npm run start      # serves /dist on $PORT (default 3000)
```

## Deploy — Railway

1. Push this repo to GitHub.
2. Railway → New Project → Deploy from GitHub repo.
3. Railway auto-detects Node + reads `railway.json` (build: `npm ci && npm run build`, start: `npm run start`).
4. Railway provides a public URL. Add your custom domain under **Settings → Networking → Custom Domain**.

## Deploy — Cloudflare (domain + protection)

1. Add the domain to Cloudflare; point your registrar's nameservers at Cloudflare.
2. In Cloudflare DNS, add a **CNAME** for your domain → the Railway-provided host (orange-cloud / **Proxied** ON for DDoS protection + caching).
3. SSL/TLS mode: **Full (strict)**.
4. (Optional) Turn on **Always Use HTTPS** and a basic **WAF** managed ruleset.

## Swap in the real logo

The heart is currently an SVG (`src/components/HeartSVG.jsx`). To use the real Canva PNG,
drop two transparent half-PNGs into `public/` and replace the `<HeartSVG>` calls in
`src/components/HeartReveal.jsx` with `<img>` tags (left half / right half).

## TODO (need from the client)
- Real logo art (transparent PNG, ideally split L/R halves)
- Sponsor logo image files
- Real link targets for nav pills (About, Science, Where/When, Vision, Donate, Connect)
- Donation link (e.g. PayPal / GoFundMe / Stripe)
