"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { DAYS, dayColors, itinerary, stopsOfDay } from "@/data/itinerary";
import { formatDistance, formatDuration } from "@/lib/geo";
import type { DayRoute } from "./MapView";
import NearMe from "./NearMe";
import type { Hotel } from "@/data/hotels";
import type { LatLng } from "@/lib/geo";

// The map library needs window/canvas and is heavy, so it loads lazily, in the browser only.
const MapView = dynamic(() => import("./MapView"), {
  ssr: false,
  loading: () => <div className="map-skeleton" aria-busy="true">Loading map...</div>,
});

export default function ItineraryExplorer() {
  // One selected stop, shared by the list and the map (lifted state).
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [userPoint, setUserPoint] = useState<LatLng | null>(null);
  const [nearest, setNearest] = useState<Hotel | null>(null);
  const [routes, setRoutes] = useState<Record<number, DayRoute>>({
    1: { status: "loading" }, 2: { status: "loading" }, 3: { status: "loading" },
  });

  // Ask OUR route handler for each day's driving route (one day at a time, gently).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      for (const day of DAYS) {
        const coordinates = stopsOfDay(day).map((s) => [s.lat, s.lng]);
        try {
          const res = await fetch("/api/route", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ coordinates }),
          });
          if (!res.ok) throw new Error("route failed");
          const data = await res.json();
          if (!cancelled) setRoutes((r) => ({ ...r, [day]: { status: "ok", ...data } }));
        } catch {
          if (!cancelled) setRoutes((r) => ({ ...r, [day]: { status: "error" } }));
        }
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const okRoutes = DAYS.map((d) => routes[d]).filter((r) => r.status === "ok") as Extract<DayRoute, { status: "ok" }>[];
  const tripMeters = okRoutes.reduce((sum, r) => sum + r.distanceM, 0);
  const tripSeconds = okRoutes.reduce((sum, r) => sum + r.durationS, 0);

  return (
    <>
    <div className="explorer">
      <div>
        <h2 style={{ marginTop: 0 }}>Stops</h2>
        {okRoutes.length === DAYS.length && (
          <p className="muted" role="status">
            Whole trip by road: <strong>{formatDistance(tripMeters)}</strong>, about {formatDuration(tripSeconds)} driving.
          </p>
        )}
        {DAYS.map((day) => {
          const r = routes[day];
          const dayStops = stopsOfDay(day);
          return (
            <section key={day} aria-label={`Day ${day}`}>
              <div className="day-head">
                <h3>Day {day}</h3>
                <span className="muted" aria-live="polite">
                  {r.status === "ok" && `${formatDistance(r.distanceM)} · ${formatDuration(r.durationS)}`}
                  {r.status === "loading" && "Loading route..."}
                  {r.status === "error" && "Route unavailable (dashed line)"}
                </span>
              </div>
              <ol className="stops">
                {dayStops.map((s, i) => {
                  const n = itinerary.findIndex((x) => x.id === s.id) + 1;
                  const leg = r.status === "ok" ? r.legs[i] : undefined; // leg i = this stop -> next stop
                  return (
                    <li key={s.id}>
                      <button className="stop-btn" aria-pressed={selectedId === s.id} onClick={() => setSelectedId(s.id)}>
                        <span className="badge-n" style={{ background: dayColors[day] }} aria-hidden="true">{n}</span>
                        <span>
                          <strong>{s.name}</strong>
                          <br /><span className="muted">{s.time} &middot; {s.type}</span>
                        </span>
                      </button>
                      {i < dayStops.length - 1 && (
                        <div className="leg">
                          {leg ? `${formatDistance(leg.distanceM)} · ${formatDuration(leg.durationS)} to next stop` : "\u00A0"}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
      <div className="map-wrap" role="region" aria-label="Itinerary map">
        <MapView stops={itinerary} selectedId={selectedId} onSelect={setSelectedId} routes={routes} userPoint={userPoint} nearest={nearest} />
      </div>
    </div>
    <NearMe onResult={(p, h) => { setUserPoint(p); setNearest(h); }} />
    </>
  );
}
