"use client";
import { useEffect, useState } from "react";
import { hotels, type Hotel } from "@/data/hotels";
import { distanceKm, type LatLng } from "@/lib/geo";

type Status = "idle" | "asking" | "allowed" | "denied" | "unavailable" | "city";
interface Place { name: string; lat: number; lng: number }

interface Props {
  onResult: (point: LatLng | null, nearest: Hotel | null) => void;
}

const sortedByDistance = (from: LatLng) =>
  hotels.map((h) => ({ hotel: h, km: distanceKm(from, h) })).sort((a, b) => a.km - b.km);

export default function NearMe({ onResult }: Props) {
  const [status, setStatus] = useState<Status>("idle");
  const [label, setLabel] = useState("");
  const [list, setList] = useState<{ hotel: Hotel; km: number }[]>([]);
  const [query, setQuery] = useState("");
  const [places, setPlaces] = useState<Place[]>([]);
  const [searchMsg, setSearchMsg] = useState("");

  function apply(point: LatLng, from: string) {
    const sorted = sortedByDistance(point);
    setList(sorted.slice(0, 3));
    setLabel(from);
    onResult(point, sorted[0].hotel);
  }

  // Only runs after the traveller clicks the button. Nothing is stored.
  function useMyLocation() {
    if (!("geolocation" in navigator)) {
      setStatus("unavailable");
      return;
    }
    setStatus("asking");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        apply({ lat: pos.coords.latitude, lng: pos.coords.longitude }, "your location");
        setStatus("allowed");
      },
      (err) => {
        onResult(null, null);
        setList([]);
        setStatus(err.code === err.PERMISSION_DENIED ? "denied" : "unavailable"); // unavailable or timeout
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
    );
  }

  // City search: waits until the user stops typing (debounce 500 ms) before calling our geocode route.
  useEffect(() => {
    const q = query.trim();
    if (q.length < 3) { setPlaces([]); setSearchMsg(""); return; }
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        setSearchMsg("Searching...");
        const res = await fetch(`/api/geocode?q=${encodeURIComponent(q)}`, { signal: ctrl.signal });
        if (!res.ok) throw new Error("search failed");
        const data = (await res.json()) as { results: Place[] };
        setPlaces(data.results);
        setSearchMsg(data.results.length ? "" : "No places found. Try another name.");
      } catch (e) {
        if ((e as Error).name !== "AbortError") setSearchMsg("Search is unavailable right now. Please try again.");
      }
    }, 500);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [query]);

  function pickPlace(p: Place) {
    apply({ lat: p.lat, lng: p.lng }, p.name.split(",")[0]);
    setStatus("city");
    setPlaces([]);
    setQuery("");
  }

  const showSearch = status === "denied" || status === "unavailable" || status === "city";

  return (
    <section className="card" aria-labelledby="nearme-title">
      <h2 id="nearme-title" style={{ marginTop: 0 }}>Hotels near you</h2>
      <p className="muted">
        We use your location only on this page, to sort hotels by distance. It is not stored or sent anywhere else.
      </p>
      <button onClick={useMyLocation} disabled={status === "asking"}>
        {status === "asking" ? "Waiting for permission..." : "Use my location"}
      </button>

      <div role="status" aria-live="polite" style={{ marginTop: 12 }}>
        {status === "denied" && <p>No problem, location is off. You can search for a city instead.</p>}
        {status === "unavailable" && <p>We could not get your location this time. You can search for a city instead.</p>}
      </div>

      {showSearch && (
        <div>
          <label htmlFor="city-search"><strong>Search a city</strong></label>
          <input
            id="city-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="For example: Pune"
            autoComplete="off"
          />
          <div role="status" aria-live="polite" className="muted">{searchMsg}</div>
          {places.length > 0 && (
            <ul className="places" aria-label="Search results">
              {places.map((p, i) => (
                <li key={i}><button className="place-btn" onClick={() => pickPlace(p)}>{p.name}</button></li>
              ))}
            </ul>
          )}
        </div>
      )}

      {list.length > 0 && (status === "allowed" || status === "city") && (
        <div>
          <h3>Nearest to {label}</h3>
          <ol className="nearest">
            {list.map(({ hotel, km }, i) => (
              <li key={hotel.id}>
                <strong>{hotel.name}</strong>, {hotel.city}: about {Math.round(km)} km away
                {i === 0 && " (nearest, shown on the map)"}
              </li>
            ))}
          </ol>
          <p className="muted">Distances are in a straight line, not by road.</p>
        </div>
      )}
    </section>
  );
}
