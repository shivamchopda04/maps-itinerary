import ItineraryExplorer from "@/components/ItineraryExplorer";
import { DAYS, stopsOfDay } from "@/data/itinerary";

export const metadata = { title: "Goa itinerary" };

// Server component: the text arrives in the first HTML (fast, good for SEO).
// The heavy map is a small client "leaf" loaded afterwards.
export default function ItineraryPage() {
  return (
    <>
      <div className="card">
        <h1 style={{ marginTop: 0 }}>3 days in Goa</h1>
        <p className="muted">
          {DAYS.map((d) => `Day ${d}: ${stopsOfDay(d).map((s) => s.name).join(", ")}`).join(". ")}.
        </p>
      </div>
      <ItineraryExplorer />
    </>
  );
}
