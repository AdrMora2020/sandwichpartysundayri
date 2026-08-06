# Sandwich Party Sunday

A scroll-driven landing page for **Sandwich Party Sunday (SPS)**, a registered 501(c)(3) nonprofit in Providence, Rhode Island.

**Live site:** https://www.sandwichpartysundayri.com

Every Sunday at 11 AM, SPS hands out bagged lunches at Mathewson Street Church in Providence. The lunches open the door. The conversations are the point. This site had to carry that feeling, not just list the facts.

---

## The idea

The SPS logo is a PB&J sandwich shaped like a heart.

The page opens on that heart, whole and centered. As you scroll, it cracks open. The two halves pull apart, crumbs drift up past the viewport, and the mission sits behind it. It is the first thing a visitor sees and it sets the tone for everything below.

Everything after that keeps the same handmade feel: polaroid photo frames, retro marquee ribbons between sections, and crumbs floating through the background of every section.

## How the motion works

All of the hero animation reads from a single scroll progress value from Framer Motion's `useScroll`, passed down into the heart halves and the crumb field. The split, the parallax drift, and the fade stay locked to each other instead of running on independent timers.

Section reveals use `whileInView` with one shared easing curve so the whole page feels like a single piece.

**Accessibility:** animated elements check `prefers-reduced-motion` first. The stat counters snap straight to their final values and the drift stops. Nothing is hidden behind an animation, so the page reads fine with motion disabled.

## Tech stack

| | |
|---|---|
| Framework | React 18 |
| Build tool | Vite 5 |
| Animation | Framer Motion 11 |
| Styling | Plain CSS with custom properties, no framework |
| Hosting | Vercel |
| Analytics | Vercel Analytics |
| Donations | Stripe payment link |

No CSS framework and no component library. The visual system is about 600 lines of hand-written CSS driven by custom properties for the PB&J palette (`--pb`, `--grape`, `--crust`, `--cream`).

## Running it locally

```bash
npm install
npm run dev
```

Opens on http://localhost:5173. The dev server logs requests in a uvicorn-style format, configured in [vite.config.js](vite.config.js).

```bash
npm run build     # production build into /dist
npm run preview   # serve the built output locally
```

## Project structure

```
src/
  App.jsx                  page composition and section order
  index.css                visual system, palette tokens, responsive rules
  components/
    HeartReveal.jsx        scroll-driven hero, crumb field, parallax
    HeartHalf.jsx          one half of the splitting logo
    Navbar.jsx             sticky nav with mobile drawer
    AboutSPS.jsx           story, goals, in-action video
    Founder.jsx            Lucas Johnson's story
    ContentSections.jsx    Science, Where & When, Vision, Donate, Connect
    Facts.jsx              stat counters with reduced-motion handling
    Marquee.jsx            scrolling ribbon dividers
    Polaroid.jsx           tilted photo frame
    Crumbs.jsx             per-section background crumbs
    Flourishes.jsx         decorative page-level accents
    SponsorLogo.jsx        sponsor tile with text fallback
public/
  logo/     photos/     sponsors/     team/     videos/
```

Image-heavy components fail gracefully. If a sponsor logo or photo is missing, the element removes itself or falls back to text instead of showing a broken image.

## Deploying

The site is a static build. `npm run build` outputs to `/dist`, which Vercel serves directly. Any static host works the same way.

## Credits

Built by [Adrian Mora](https://github.com/AdrMora2020) for Lucas Johnson, Executive Director of Sandwich Party Sunday.

## Usage

The source is public so people can see how the site was put together. It is not a template and it is not open source.

Sponsor logos, photography, and SPS branding belong to their respective owners and appear here only because they are on the live site. Please do not reuse them.
