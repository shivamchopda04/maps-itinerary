export type StopType = "airport" | "hotel" | "beach" | "fort" | "heritage";

export interface Stop {
  id: string;
  day: 1 | 2 | 3;
  name: string;
  type: StopType;
  time: string; // 24h, local time
  lat: number;
  lng: number;
  note: string;
}

// 3 days x 3 stops in Goa. Coordinates are approximate (good enough for a map demo).
export const itinerary: Stop[] = [
  { id: "s1", day: 1, name: "Goa Airport (Dabolim)", type: "airport", time: "10:00", lat: 15.3808, lng: 73.8314, note: "Arrive and collect a pre-booked taxi." },
  { id: "s2", day: 1, name: "Seaside Resort, Candolim", type: "hotel", time: "12:30", lat: 15.518, lng: 73.7627, note: "Check in and have lunch." },
  { id: "s3", day: 1, name: "Calangute Beach", type: "beach", time: "16:30", lat: 15.5439, lng: 73.7553, note: "Sunset walk on the beach." },
  { id: "s4", day: 2, name: "Fort Aguada", type: "fort", time: "09:30", lat: 15.4925, lng: 73.7736, note: "17th-century Portuguese fort and lighthouse." },
  { id: "s5", day: 2, name: "Basilica of Bom Jesus, Old Goa", type: "heritage", time: "12:00", lat: 15.5009, lng: 73.9116, note: "UNESCO World Heritage church." },
  { id: "s6", day: 2, name: "Fontainhas, Panjim", type: "heritage", time: "15:30", lat: 15.4989, lng: 73.8278, note: "Old Latin Quarter, cafes and painted houses." },
  { id: "s7", day: 3, name: "Anjuna Beach", type: "beach", time: "10:00", lat: 15.5736, lng: 73.7414, note: "Morning swim and breakfast at a beach shack." },
  { id: "s8", day: 3, name: "Chapora Fort", type: "fort", time: "13:00", lat: 15.6055, lng: 73.736, note: "Hilltop fort with wide coastal views." },
  { id: "s9", day: 3, name: "Vagator Beach", type: "beach", time: "15:30", lat: 15.6018, lng: 73.733, note: "Relax before the trip ends." },
];

// Pin colours by day. All have enough contrast with the white number on top.
export const dayColors: Record<number, string> = { 1: "#0369a1", 2: "#b45309", 3: "#047857" };
export const DAYS = [1, 2, 3] as const;

export const stopsOfDay = (day: number) => itinerary.filter((s) => s.day === day);
