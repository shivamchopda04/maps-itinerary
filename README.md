# Trips: Itinerary Map, Routes and Near Me

Day 21 mini-project feeder. Built with Next.js 14 (App Router), TypeScript, **Leaflet** + **OpenStreetMap** (via react-leaflet). No map token is needed.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000/itinerary
```

No `.env.local` is required. `.env.example` lists two optional server-side URLs.

## Why Leaflet and not Mapbox

Both teach the same ideas (tiles, markers, popups, route line). Leaflet with OpenStreetMap needs no account or token, so there is nothing to leak. The map component is isolated in `MapView.tsx`, so swapping to Mapbox later only touches that file and the route handler.

## Assignment A: Itinerary map with pins

- `src/data/itinerary.ts`: JSON for 3 days x 3 stops (name, type, time, lat, lng).
- `/itinerary` is a **server component** (text arrives in the first HTML). The map is a **lazy-loaded client component** (`next/dynamic`, `ssr: false`) with a grey skeleton while it loads.
- Pins are numbered 1 to 9 and coloured by day (blue, amber, green). Clicking a pin opens a popup with the stop details.
- The side list and the map share one `selectedId` state. Click a list item: map pans and the popup opens. Click a pin: the list item highlights.
- The map fits all pins on first load.
- Keyboard: Tab to a list item or a pin, press Enter to select. Pins have labels (`Stop 3: Calangute Beach`). The list works without the map.

## Assignment B: Routes and near me

- `POST /api/route` is our own route handler. It validates 2 to 25 `[lat, lng]` points, calls the directions service (OSRM) from the server, and **caches** answers for an hour (same stops, same answer).
- Each day gets a route line in its colour. The list shows the **distance and time of every leg** and the **total for each day** and for the whole trip. If a route cannot load, a dashed straight line is drawn and a calm message is shown.
- **Use my location** runs only after a click, explains why, and never stores anything:
  - allowed: nearest hotels sorted by distance, nearest hotel shown on the map
  - denied: friendly message + **city search box**
  - unavailable or timeout: message + the same **city search box**
- Stretch done: search box with **debounce** (500 ms) and **geocoding** (`GET /api/geocode`).
- Stretch not done: clustering of pins, driving/walking toggle.

## Keys and tokens

| Key / token | Used for | Public or secret | Restrictions and notes |
|---|---|---|---|
| None for OpenStreetMap tiles | Map pictures in the browser | Nothing to protect | Must show the attribution (done). Fair use only: not for heavy production traffic |
| None for OSRM directions | `/api/route` (server only) | Nothing to protect | Public demo server, for training. Set `ROUTING_API_BASE` to your own or a paid service in production |
| None for Nominatim geocoding | `/api/geocode` (server only) | Nothing to protect | Needs an identifying User-Agent (set), max about 1 request per second (we debounce and cache) |
| `ROUTING_API_BASE`, `GEOCODE_API_BASE` | Optional server URLs | Not secrets | Kept in env so they can change without code changes |
| *If swapped to Mapbox:* `NEXT_PUBLIC_MAP_TOKEN` | Tiles in the browser | **Public by design** (anyone can read it in DevTools) | Restrict by allowed website (HTTP referrer), allow only the services you use, set a daily limit and a budget alert |
| *Payment secret key (Day 16)* | Server only | **Secret** | Never in the browser, never committed |

A public map token is normal. An unrestricted public token is a blank cheque.

## Test checklist (keyboard and fallbacks)

1. Open `/itinerary`. The text appears first, then the grey skeleton turns into the map.
2. Press Tab: focus moves through the list items, then the pins. Enter selects. The focus ring is visible.
3. Click "Use my location" and choose **Allow**: nearest hotels appear.
4. Reload, click it and choose **Block**: the calm message and the city search appear. Type "Pune": results appear after you stop typing.
5. Stop the dev server's internet (or use a wrong `ROUTING_API_BASE`): dashed lines and "Route unavailable" appear, and the page still works.
