import Link from "next/link";

export default function Home() {
  return (
    <div className="card">
      <h1>Trips: Maps and Location</h1>
      <p>See where every stop is, how far apart they are, and which hotel is nearest to you.</p>
      <Link className="btn" href="/itinerary">Open the Goa itinerary</Link>
    </div>
  );
}
