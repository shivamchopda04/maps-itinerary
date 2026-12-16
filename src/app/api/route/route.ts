import { NextResponse } from "next/server";

/**
 * Directions through OUR OWN route handler (not straight from the browser), so that:
 *  - any token/URL stays in server env, and we control what is allowed
 *  - results are cached (same stops = same answer, no extra provider requests)
 * Provider: OSRM (OpenStreetMap routing). The public demo server needs no key (training use only).
 */
const API_BASE = process.env.ROUTING_API_BASE ?? "https://router.project-osrm.org";
const CACHE_MS = 60 * 60 * 1000;
const cache = new Map<string, { at: number; data: unknown }>();

type Pt = [number, number]; // [lat, lng]

function parsePoints(input: unknown): Pt[] | null {
  if (!Array.isArray(input) || input.length < 2 || input.length > 25) return null;
  const out: Pt[] = [];
  for (const p of input) {
    if (!Array.isArray(p) || p.length !== 2) return null;
    const [lat, lng] = p;
    if (typeof lat !== "number" || typeof lng !== "number") return null;
    if (!(lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180)) return null;
    out.push([lat, lng]);
  }
  return out;
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const pts = parsePoints(body?.coordinates);
  if (!pts) {
    return NextResponse.json({ error: "Send 2 to 25 [lat, lng] points" }, { status: 400 });
  }

  const key = pts.map(([a, b]) => `${a.toFixed(5)},${b.toFixed(5)}`).join("|");
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_MS) {
    return NextResponse.json(hit.data, { headers: { "x-cache": "HIT" } });
  }

  // OSRM wants "lng,lat;lng,lat" (longitude first!)
  const path = pts.map(([lat, lng]) => `${lng},${lat}`).join(";");
  try {
    const res = await fetch(`${API_BASE}/route/v1/driving/${path}?overview=full&geometries=geojson`, {
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`provider status ${res.status}`);
    const json = await res.json();
    const route = json.routes?.[0];
    if (!route) throw new Error("no route found");

    const data = {
      // GeoJSON is [lng, lat]; Leaflet wants [lat, lng]
      geometry: (route.geometry.coordinates as [number, number][]).map(([lng, lat]) => [lat, lng]),
      distanceM: route.distance as number,
      durationS: route.duration as number,
      legs: (route.legs as { distance: number; duration: number }[]).map((l) => ({
        distanceM: l.distance,
        durationS: l.duration,
      })),
    };
    cache.set(key, { at: Date.now(), data });
    return NextResponse.json(data, { headers: { "x-cache": "MISS" } });
  } catch (err) {
    console.error("[route] failed:", err);
    return NextResponse.json({ error: "Route unavailable right now" }, { status: 502 });
  }
}
