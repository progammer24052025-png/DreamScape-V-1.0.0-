# DreamScape

> Build a small world that remembers you.

DreamScape is a cozy, local-first world-building game that runs in the browser. You sculpt a
floating island tile by tile, raise a companion creature that grows with the attention you give it,
plant memories that bloom into flowers, and wander other dreamers' islands for something rare.

Everything is saved on your own device — no account, no server, no cloud sync.

![DreamScape landing page](docs/screenshots/landing.png)

---

## Contents

- [What it is](#what-it-is)
- [Screenshots](#screenshots)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Run it from another device](#run-it-from-another-device)
- [Controls](#controls)
- [How saving works](#how-saving-works)
- [Scripts](#scripts)
- [Project structure](#project-structure)
- [Troubleshooting](#troubleshooting)

---

## What it is

A **stylized 3D island game**, not a photorealistic open-world RPG. The island is a sculpted
low-poly heightfield with grass, water, sky and props, viewed in third person. The point is calm
creative expression, not combat or grind.

- **Local-first.** Your save lives in `localStorage` under `dreamscape.save.v1`.
- **No auth.** There is no login, no Supabase, no database to configure.
- **Installable.** It is a PWA, so it can be installed to the desktop or a phone home screen and
  opened offline.

## Screenshots

| Island | Companions |
| --- | --- |
| ![Island](docs/screenshots/play.png) | ![Companion grove](docs/screenshots/creatures.png) |

| Dream islands | Memory garden |
| --- | --- |
| ![Dream islands](docs/screenshots/explore.png) | ![Memory garden](docs/screenshots/journal.png) |

| Collection | Settings |
| --- | --- |
| ![Collection](docs/screenshots/collection.png) | ![Settings](docs/screenshots/settings.png) |

## Features

- **Tile-by-tile island building** — raise ground, trees, rocks, water and houses on an 9×9 grid
  that is smoothed into a single sculpted 3D mesh.
- **A 3D world you walk through** — third-person explorer with orbit camera, sprint and jump.
- **Companion creatures** — eight species, four growth stages each, with bond, fullness and joy
  that drift over time. Feed, pet, play and sing to raise them.
- **Memory garden** — write a moment, tag how it felt, and a flower grows on your island.
- **Dream islands** — generated visitors' islands that rotate daily; explore one to find an
  artifact and leave a trace.
- **Collections & achievements** — artifacts by rarity, decorations, daily quests and streak gifts.
- **Offline-friendly** — installable PWA with a service worker app shell.
- **Touch and keyboard** — tap-to-build and drag-to-orbit work the same on phones.

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 14 (App Router), React 18, TypeScript (strict) |
| 3D | three.js + `@react-three/fiber` |
| State | Zustand with `persist` (localStorage) |
| Styling | Tailwind CSS + hand-written CSS in `styles/game.css` |
| PWA | Custom service worker (`public/sw.js`) + web manifest |
| Quality | ESLint (`--max-warnings=0`), Prettier, Jest |

> `@react-three/drei` is still listed in `package.json` from an earlier iteration; the scene itself
> is written against plain `three` and `@react-three/fiber`.

## Getting started

**Prerequisites:** Node.js 18+ and npm 9+.

```bash
# install dependencies
npm install

# start the dev server on http://localhost:3000
npm run dev
```

Open <http://localhost:3000> and press **Enter your world**. No environment variables, database or
API keys are needed. `.env.example` is left over from an earlier server-backed iteration and can be
ignored.

### Production build

```bash
npm run build
npm run start
```

`npm run build` produces the optimized `.next/` output; `npm run start` serves it on port 3000.

## Run it from another device

By default Next.js listens only on `localhost`. To reach the app from a phone or another computer
on the same network, bind to all interfaces:

```bash
# production server
npx next start -H 0.0.0.0 -p 3000

# or the dev server
npx next dev -H 0.0.0.0 -p 3000
```

Then open `http://<your-machine-ip>:3000` on the other device (find your IPv4 address with
`ipconfig` on Windows or `ip addr` on Linux/macOS).

If Windows Firewall prompts, allow Node.js on **private** networks only.

## Controls

| Action | Key / gesture |
| --- | --- |
| Move | `W` `A` `S` `D` or arrow keys, or the on-screen stick |
| Sprint | Hold `Shift` |
| Jump | `Space` |
| Orbit the camera | Drag anywhere on the island |
| Place / remove | Tap a tile in **Decorate** mode |
| Care for your creature | `E` feed · `F` pet · `R` play · `Q` sing |
| Switch pages | Bottom tab bar (Island, Creatures, Explore, Journal, Collection) |

## How saving works

- The whole game state is persisted by Zustand under the key `dreamscape.save.v1`.
- Writes happen on every meaningful change; there is no manual save button.
- **Settings → Start over** wipes the local save and begins a fresh world.
- Because the save is in `localStorage`, clearing site data for the origin also clears the world.
- The service worker caches the app shell for offline use. If you ever see a stale "offline" page
  during local development, see the troubleshooting section below.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint with zero warnings allowed |
| `npm run type-check` | `tsc --noEmit` |
| `npm run format` | Prettier over `ts,tsx,json,md` |
| `npm test` | Jest unit tests |

## Project structure

```
.
├── app/                      # Next.js App Router
│   ├── page.tsx              # Landing page
│   ├── play/                 # Game shell (island, creatures, explore, journal, collection, settings)
│   └── offline/              # Offline fallback page
├── components/
│   ├── game/                 # IslandBoard, Island3D, Onboarding, CreatureArt, HUD, UI primitives
│   └── pwa/                  # Service worker registration
├── lib/game/                 # World generation, engine rules, content data, store, sound, 3D helpers
├── styles/                   # Global CSS and game CSS
├── public/                   # Art, sounds, manifest, service worker
├── docs/screenshots/         # Images used in this README
└── tests/                    # Jest tests
```

## Troubleshooting

**The app shows an offline / cached dashboard**

The service worker (`public/sw.js`) caches the app shell. In development it is skipped on
`localhost`, but a browser that previously loaded a production build can still be controlled by an
old worker.

1. Open DevTools → **Application → Service Workers → Unregister**.
2. Then **Application → Storage → Clear site data**.
3. Hard-reload (`Ctrl` + `Shift` + `R`).

**Port 3000 is busy**

```bash
# Windows
netstat -ano | grep :3000
taskkill //F //PID <pid>
```

**Build fails after switching between `dev` and `build`**

Next.js shares the `.next/` directory, so stop the dev server before building:

```bash
rm -rf .next
npm run build
```

**The 3D island is blank**

The scene needs WebGL. Enable hardware acceleration in the browser, or check that the tab is in the
foreground — animations pause when the page is hidden.

---

Built for calm evenings and small worlds. 🌙
