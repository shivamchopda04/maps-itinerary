import "./globals.css";
import Link from "next/link";

export const metadata = { title: "Trips: Itinerary Map", description: "Maps and location assignment" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="top">
          <Link href="/">Trips</Link>
          <Link href="/itinerary">Itinerary</Link>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
