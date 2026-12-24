# Pantune

A tuner for handpan makers. Start a recording, strike one tone field after another and Pantune measures the three partials of each (F1, F2 and F3), shows how far they are from their targets in cents, and colours the field on a diagram of the whole instrument. Every strike is kept, per instrument and tuning session, on the device.

"Pantune" is a working title. The specification is in [docs/spec-phase-1.md](docs/spec-phase-1.md) (German).

## Running it

```bash
npm install
npm run dev
```

Open http://localhost:5173. The microphone works on localhost and over HTTPS only.

To try it on a phone in the same network:

```bash
npm run dev:phone
```

This serves the app over HTTPS with a self-signed certificate; accept the browser's warning once. Installing Pantune as an app and using it offline need a real HTTPS address, so they cannot be tried this way.

Settings → Developer mode adds frequencies in Hz, raw data and test strikes ("Simulate strike", "Play test tone"), so Pantune can be tried without a handpan.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server on localhost |
| `npm run dev:phone` | Development server in the local network, over HTTPS |
| `npm test` | Unit tests (Vitest), including the analysis of synthetic strikes |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | Oxlint |
| `npm run build` | Typecheck and production build with service worker into `dist/` |
| `npm run preview` | Serve the production build on localhost |
| `npm run deploy` | Build and publish to Cloudflare |
| `npm run icons` | Regenerate the app icons in `public/` |

## Deploying

Pantune is hosted on Cloudflare Workers as static files, at https://handpan-stimmen.com; there is no server code. The Worker's name, domain and settings are in `cloudflare.config.ts`.

```bash
npx cf auth login
npm run deploy
```

Signing in is needed once per computer. `npm run build && npx cf deploy ./dist --dry-run` checks a deployment without uploading anything.

Instruments and measurements are stored in the browser per web address. If the app moves to another domain, they do not move with it.

Visits are counted with Cloudflare Web Analytics, through the script at the end of `index.html`. Cloudflare can also add that script by itself, which could count visits twice; `no-transform` in `public/_headers` prevents this.

## How it is built

- React, TypeScript and Vite, as a progressive web app; no backend.
- `src/core`: music theory, scales, the analysis of a strike (FFT, peak search around each target, refined between FFT bins) and synthetic test strikes.
- `src/audio` and `src/worker`: the microphone runs through an audio worklet; strike detection and analysis run in a web worker.
- `src/data`: instruments, sessions, measurements and settings in IndexedDB (Dexie). Measured frequencies are stored, cents are computed for display.
- `src/i18n`: the texts and date formats in German (the default) and English. Both languages have the same shape, so the typecheck reports a missing text.
- `src/ui`: pages, the handpan diagram, results, spectrum and history.
- Thresholds and analysis parameters are in `src/core/config.ts`. They are provisional until confirmed on a real handpan.
