# Sandwich Party Sunday

The website of **Sandwich Party Sunday (SPS)**, a registered 501(c)(3) nonprofit in Providence, Rhode Island.

**Live site:** https://www.sandwichpartysundayri.com

On Sundays at 11 AM, SPS shares bagged lunches at Mathewson Street Church in Providence. The meal opens the door. What matters is what comes after it: people who come for lunch are invited to help make it. The site has one job, to make that clear in the first few seconds and give people an easy way in.

> Meal, then connection, then contribution, then the next chapter.

---

## The idea

The SPS logo is a PB&J sandwich shaped like a heart.

The page opens on that heart, whole, next to the headline. As you scroll it moves to the middle and tears open, and the paper behind it rips along the same line, from the top of the screen to the bottom. Behind it is the group. The photo is wider than any phone, so it slides from one end to the other while you scroll, and everybody in it gets seen.

The rest keeps the same handmade feel:

- One line of jelly runs down the page from section to section, and drips off the grape ones.
- Press stories come in paper lunch bags, with a sandwich that peeks out.
- The three goals build a sandwich, a layer each. When it is finished it tips up, and it is the logo.
- The research numbers are spelled in bread crumbs, exactly one for each country or study.
- "Build your sandwich" turns the ways to help into layers, then starts your message to Lucas.
- The kitchen video plays inside a slice of bread.

## How the motion works

The whole hero reads from one number, how far you have scrolled, so the heart, the paper, the photo and the words stay locked together ([Hero.jsx](src/components/Hero.jsx)). The timing is a short list at the top of that file. Everything that moves is a transform or an opacity.

Details that matter on real phones:

- The scroll length is fixed until the width changes, so a toolbar sliding away never moves the animation under your finger.
- The stage is sized for the screen without the toolbar, and the words and buttons are placed for the screen with it.
- Chrome on iPhone resizes the whole page as its toolbar moves. [screen.js](src/screen.js) remembers the tallest size, so what you are reading doesn't jump.
- The red heart button stays away while you read down, and comes back with the menu bar when you scroll up.
- The menu closes with a swipe, or with Android's back button.
- Windows too short to show the headline and buttons together, such as at 400% zoom, get a still version.

## How it loads fast

- The build writes the finished page into the HTML, styles included, so it shows before any JavaScript arrives. React then takes over what is already there ([start.jsx](src/start.jsx), and `prerender` in [vite.config.js](vite.config.js)). It draws the same components, so there is nothing to keep in step.
- The heart is a plain picture until the one that tears is loaded and measured. The group photo waits its turn behind it.
- The font rules live at the top of [index.css](src/index.css) instead of in a stylesheet the page has to wait for. Stand-in fonts are sized to match, so the words don't jump when the real ones arrive.
- The 3D scenes and the video load shortly before you reach them.
- Files in `/assets` have a fingerprint in their name and are kept for a year. Photos and logos are kept for a day, so **a replaced photo can take a day to reach someone who has been here before**. Give it a new name if it can't wait.

Anything a component draws first has to come out the same in the build, which has no `window`. Read the window in an effect, not while drawing.

## The 3D sandwich

The sandwich and the crumbs are drawn live with WebGL2, in about 25 KB of code with no 3D library ([src/gl/](src/gl/)). The bread is traced from the logo, and the ink lines, colors and lettering match it.

| | |
|---|---|
| [heart.js](src/gl/heart.js) | The heart's outline |
| [sandwich.js](src/gl/sandwich.js) | Draws the slices, peanut butter, jelly, ink lines and shadow |
| [stack.js](src/gl/stack.js) | Drops layers in, squashes them, lifts them out |
| [crumbs.js](src/gl/crumbs.js) | Packs crumbs into a number and moves them |
| [useStage.js](src/components/useStage.js) | Loads a scene just before you reach it, and draws only while something moves |

Browsers without WebGL2, people who ask for less motion, and screens where the words would not fit get a picture and a list with the same words.

## Accessibility

Built to WCAG 2.2 AA, checked with axe and by keyboard: skip link, one `h1`, headings in order, full keyboard use, visible focus, 44px targets, and focus that returns where it came from when a menu or dialog closes. Nothing autoplays with sound, and the one video has no sound at all and always shows a pause button.

With **reduced motion** turned on, the hero is still, counters show their final numbers, the goals and research are plain lists, and the video waits to be asked.

## Tech

| | |
|---|---|
| Framework | React 18, Vite 5 |
| Animation | Framer Motion 11, plain WebGL2 for the sandwich and crumbs |
| Styling | Plain CSS with custom properties, no framework |
| Form | One Vercel function, sending through Resend |
| Analytics | Vercel Web Analytics, only after a visitor accepts |
| Donations | Stripe payment link, no card data on this site |
| Hosting | Vercel |

## Editing the site

Copy lives in plain data files. There is no admin panel.

| To change | Edit |
|---|---|
| Headlines, Sunday time and place, mission, steps, goals, research and its crumb counts, ways to help, sponsors, gifts, menu, Stripe link | [src/content.js](src/content.js) |
| Press stories, friend quotes, friend videos | [src/stories.js](src/stories.js) |
| Email, phone, Instagram | [src/contact.js](src/contact.js) |
| Privacy and terms | [src/legal/](src/legal/) |
| Form fields and limits, shared by the browser and the server | [shared/contact-rules.js](shared/contact-rules.js) |

Two house rules: every number on the site has a published source, and every quote is real and used with permission.

When the Privacy or Terms text changes, update the date at the top of that page.

### Photos and video

Originals are kept out of this repo. With them in `.revamp-assets/`:

```bash
scripts/video.sh            # cuts the silent loop (Mac, needs ffmpeg)
python3 scripts/photos.py   # crops, resizes, removes location and camera data (needs Pillow)
```

Add a photo by adding a line to `PHOTOS` in the script, then use `<Photo name="..." alt="..." sizes="..." />`.

## Running it

```bash
npm install
npm run dev       # http://localhost:5173, the form's function runs here too
npm test          # the form's rules and the email function
npm run build
npm run preview
```

## The contact form

[api/contact.js](api/contact.js) checks the message and emails it. If the email does not go out, the visitor is told so, and can send the same message, already written, from Gmail, their mail app or a text. Personal details are never logged.

Set these in Vercel under **Settings > Environment Variables**, or in `.env.local` for local testing:

| Name | |
|---|---|
| `RESEND_API_KEY` | Required |
| `CONTACT_TO` | The inbox that receives messages. Without it they go to the address in [src/contact.js](src/contact.js) |
| `CONTACT_FROM` | A sender on a domain verified in Resend, such as `SPS Website <hello@sandwichpartysundayri.com>`. Without it, Resend only delivers to the account's own email address |

**Rate limit.** Serverless functions don't share memory, so a counter in code would not hold. The limit is a firewall rule, and the free Vercel plan includes one. In the project: **Firewall > Configure > New Rule**, if **Request Path** equals `/api/contact`, then **Rate Limit**, fixed window, 5 requests per 60 seconds, by IP address, respond with 429, then **Publish**. Do this before the form goes live.

On top of that: a hidden field that only bots fill in, a minimum time to fill the form, size and length limits, and a check that the request came from this site.

## Security

Headers are in [vercel.json](vercel.json): a strict Content Security Policy, HSTS, no framing, and no access to camera, microphone or location. Adding any outside script, font or embed means updating that policy.

## Credits

Built by [Adrian Mora](https://github.com/AdrMora2020) for Lucas Johnson, Executive Director of Sandwich Party Sunday.

## Usage

The source is public so people can see how the site was put together. It is not a template and it is not open source.

Sponsor logos, photography, and SPS branding belong to their respective owners and appear here only because they are on the live site. Please do not reuse them.
