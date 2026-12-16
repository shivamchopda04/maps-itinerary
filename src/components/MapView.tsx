"use client";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useMemo, useRef } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import { dayColors, itinerary, type Stop } from "@/data/itinerary";

interface Props {
  stops: Stop[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

type MarkerRefs = React.MutableRefObject<Record<string, L.Marker>>;

/** Runs inside the map: fits all pins on load, and pans to the selected stop. */
function Controller({ stops, selectedId, markers }: { stops: Stop[]; selectedId: string | null; markers: MarkerRefs }) {
  const map = useMap();

  useEffect(() => {
    const bounds = L.latLngBounds(stops.map((s) => [s.lat, s.lng] as [number, number]));
    map.fitBounds(bounds, { padding: [40, 40] }); // every pin visible on first load
  }, [map, stops]);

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

export default function MapView({ stops, selectedId, onSelect }: Props) {
  const markers = useRef<Record<string, L.Marker>>({});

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
      <Controller stops={stops} selectedId={selectedId} markers={markers} />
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
    </MapContainer>
  );
}
