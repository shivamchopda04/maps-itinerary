"use client";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useMemo, useRef } from "react";
import { CircleMarker, MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from "react-leaflet";
import { dayColors, itinerary, stopsOfDay, DAYS, type Stop } from "@/data/itinerary";
import type { Hotel } from "@/data/hotels";
import type { LatLng } from "@/lib/geo";

export type DayRoute =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ok"; geometry: [number, number][]; distanceM: number; durationS: number; legs: { distanceM: number; durationS: number }[] };

interface Props {
  stops: Stop[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  routes: Record<number, DayRoute>;
  userPoint: LatLng | null;
  nearest: Hotel | null;
}

type MarkerRefs = React.MutableRefObject<Record<string, L.Marker>>;

/** Runs inside the map: fits all pins on load, and pans to the selected stop. */
function Controller({ stops, selectedId, markers, extra }: { stops: Stop[]; selectedId: string | null; markers: MarkerRefs; extra: [number, number][] }) {
  const map = useMap();

  useEffect(() => {
    // Every pin visible on first load. When "near me" adds points, include them too.
    const pts = stops.map((s) => [s.lat, s.lng] as [number, number]).concat(extra);
    map.fitBounds(L.latLngBounds(pts), { padding: [40, 40] });
  }, [map, stops, extra]);

  useEffect(() => {
    if (!selectedId) return;
    const s = stops.find((x) => x.id === selectedId);
    if (!s) return;
    map.flyTo([s.lat, s.lng], Math.max(map.getZoom(), 13), { duration: 0.6 });
    const t = setTimeout(() => markers.current[selectedId]?.openPopup(), 650);
    return () => clearTimeout(t);
  }, [map, stops, selectedId, markers]);

  return null;
}

export default function MapView({ stops, selectedId, onSelect, routes, userPoint, nearest }: Props) {
  const markers = useRef<Record<string, L.Marker>>({});

  // Extra points to keep in view when the traveller's location / nearest hotel is known.
  const extra = useMemo(() => {
    const pts: [number, number][] = [];
    if (userPoint) pts.push([userPoint.lat, userPoint.lng]);
    if (nearest) pts.push([nearest.lat, nearest.lng]);
    return pts;
  }, [userPoint, nearest]);

  const hotelIcon = useMemo(
    () => L.divIcon({ className: "pin hotel", html: "<span>H</span>", iconSize: [30, 30], iconAnchor: [15, 15], popupAnchor: [0, -16] }),
    []
  );

  // Numbered pin (1 to 9 across the whole trip), coloured by day. Rebuilt only when the selection changes.
  const icons = useMemo(
    () =>
      Object.fromEntries(
        stops.map((s) => {
          const n = itinerary.findIndex((x) => x.id === s.id) + 1;
          const icon = L.divIcon({
            className: `pin${s.id === selectedId ? " selected" : ""}`,
            html: `<span style="background:${dayColors[s.day]}">${n}</span>`,
            iconSize: [30, 30],
            iconAnchor: [15, 15],
            popupAnchor: [0, -16],
          });
          return [s.id, icon];
        })
      ),
    [stops, selectedId]
  );

  return (
    <MapContainer center={[15.5, 73.8]} zoom={10} style={{ height: "100%", width: "100%" }} scrollWheelZoom keyboard>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Controller stops={stops} selectedId={selectedId} markers={markers} extra={extra} />

      {/* Route lines, one colour per day. If a route could not be loaded, draw a dashed straight line instead. */}
      {DAYS.map((day) => {
        const r = routes[day];
        const color = dayColors[day];
        if (r?.status === "ok") {
          return <Polyline key={day} positions={r.geometry} pathOptions={{ color, weight: 5, opacity: 0.85 }} />;
        }
        if (r?.status === "error") {
          const pts = stopsOfDay(day).map((s) => [s.lat, s.lng] as [number, number]);
          return <Polyline key={day} positions={pts} pathOptions={{ color, weight: 3, dashArray: "6 8" }} />;
        }
        return null;
      })}

      {stops.map((s) => {
        const n = itinerary.findIndex((x) => x.id === s.id) + 1;
        return (
          <Marker
            key={s.id}
            position={[s.lat, s.lng]}
            icon={icons[s.id]}
            title={`${n}. ${s.name}`}
            alt={`Stop ${n}: ${s.name}`}
            ref={(m) => { if (m) markers.current[s.id] = m; }}
            eventHandlers={{ click: () => onSelect(s.id) }}
          >
            <Popup>
              <strong>{n}. {s.name}</strong>
              <br />Day {s.day} at {s.time} ({s.type})
              <br />{s.note}
            </Popup>
          </Marker>
        );
      })}

      {userPoint && (
        <CircleMarker center={[userPoint.lat, userPoint.lng]} radius={9} pathOptions={{ color: "#fff", weight: 3, fillColor: "#2563eb", fillOpacity: 1 }}>
          <Popup>You are here</Popup>
        </CircleMarker>
      )}
      {nearest && (
        <Marker position={[nearest.lat, nearest.lng]} icon={hotelIcon} title={`Nearest hotel: ${nearest.name}`} alt={`Nearest hotel: ${nearest.name}`}>
          <Popup><strong>{nearest.name}</strong><br />{nearest.city}<br />Nearest hotel</Popup>
        </Marker>
      )}
    </MapContainer>
  );
}
