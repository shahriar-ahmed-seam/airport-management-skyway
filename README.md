# SkyWay — Next-Gen Airport & Flight Booking

A cinematic, AI-assisted flight booking and airport management experience. Search
flights across 180+ destinations, pick seats on an interactive map, pay through a
simulated checkout, and manage operations from a live admin dashboard — all with a
premium, airline-grade interface.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38bdf8?logo=tailwindcss)

## Highlights

- **Cinematic 4K hero** with a full-bleed aviation backdrop and a floating glass search card.
- **AI flight suggestions** with confidence scoring and savings callouts.
- **Interactive seat selector** and a mock payment flow — no real charges.
- **Live admin radar & dashboard** built with Recharts.
- **Framer Motion** micro-interactions throughout.
- **Mock mode by default** — runs end-to-end with zero external services.

## Tech stack

- **Framework:** Next.js 16 (App Router, React 19, React Compiler) · TypeScript
- **Styling:** Tailwind CSS v4 · custom glass/mesh utilities
- **Motion:** Framer Motion
- **Charts:** Recharts
- **State:** Zustand
- **Backend (real mode):** Supabase · Stripe (optional)

## Getting started

```bash
npm install
npm run dev   # http://localhost:3000
```

The app runs in **mock mode** (`NEXT_PUBLIC_USE_MOCK_DATA=true`) out of the box.
To connect real services, set the Supabase and Stripe values in `.env.local`.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Lint |

## Deployment

Deployed on **Vercel** in mock mode, so the live demo needs no backend.

```bash
vercel --prod
```

## Credits

Hero and imagery via [Unsplash](https://unsplash.com).
