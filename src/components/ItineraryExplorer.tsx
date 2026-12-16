"use client";
import dynamic from "next/dynamic";
import { useState } from "react";
import { DAYS, dayColors, itinerary, stopsOfDay } from "@/data/itinerary";

// The map library needs window/canvas and is heavy, so it loads lazily, in the browser only.
const MapView = dynamic(() => import("./MapView"), {
  ssr: false,
  loading: () => <div className="map-skeleton" aria-busy="true">Loading map...</div>,
});

export default function ItineraryExplorer() {
  // One selected stop, shared by the list and the map (lifted state).
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <div className="explorer">
      <div>
        <h2 style={{ marginTop: 0 }}>Stops</h2>
        {DAYS.map((day) => (
          <section key={day} aria-label={`Day ${day}`}>
            <div className="day-head"><h3>Day {day}</h3></div>
            <ol className="stops">
              {stopsOfDay(day).map((s) => {
                const n = itinerary.findIndex((x) => x.id === s.id) + 1;
                return (
                  <li key={s.id}>
                    <button
                      className="stop-btn"
                      aria-pressed={selectedId === s.id}
                      onClick={() => setSelectedId(s.id)}
                    >
                      <span className="badge-n" style={{ background: dayColors[day] }} aria-hidden="true">{n}</span>
                      <span>
                        <strong>{s.name}</strong>
                        <br /><span className="muted">{s.time} &middot; {s.type}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>
      <div className="map-wrap" role="region" aria-label="Itinerary map">
        <MapView stops={itinerary} selectedId={selectedId} onSelect={setSelectedId} />
      </div>
    </div>
  );
}
