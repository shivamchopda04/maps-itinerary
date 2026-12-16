import { NextResponse } from "next/server";

/** Geocoding: place name -> lat/lng. Used by the "search a city" fallback. */
const API_BASE = process.env.GEOCODE_API_BASE ?? "https://nominatim.openstreetmap.org";
const CACHE_MS = 60 * 60 * 1000;
const cache = new Map<string, { at: number; data: unknown }>();

export async function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get("q") ?? "").trim();
  if (q.length < 3 || q.length > 80) {
    return NextResponse.json({ error: "Type 3 to 80 characters" }, { status: 400 });
  }

  const key = q.toLowerCase();
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_MS) return NextResponse.json(hit.data);

  try {
    const res = await fetch(`${API_BASE}/search?format=jsonv2&limit=5&q=${encodeURIComponent(q)}`, {
      // Nominatim's usage policy requires an identifying User-Agent
      headers: { "User-Agent": "trips-maps-training-assignment/1.0", "Accept-Language": "en" },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`provider status ${res.status}`);
    const rows = (await res.json()) as { display_name: string; lat: string; lon: string }[];
    const data = {
      results: rows.map((r) => ({ name: r.display_name, lat: Number(r.lat), lng: Number(r.lon) })),
    };
    cache.set(key, { at: Date.now(), data });
    return NextResponse.json(data);
  } catch (err) {
    console.error("[geocode] failed:", err);
    return NextResponse.json({ error: "Search unavailable right now" }, { status: 502 });
  }
}
