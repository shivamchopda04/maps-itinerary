# Notes

## 1. Explore

- Chose **Leaflet + OpenStreetMap** because it needs no token or account.
- Read the Leaflet quickstart: a map is a stack of layers on a coordinate grid: **tiles** (base pictures), **markers** (pins), a **polyline** (route) and a **popup** (info card on top).
- Coordinates are `lat, lng` (Goa is about 15.29, 74.12). Careful: the routing service wants `lng,lat` and GeoJSON is `[lng, lat]`, while Leaflet wants `[lat, lng]`. The route handler converts between them.

## Check-in answers

1. **Why is a map key not kept secret like a payment key, and what protects it?** The map runs in the browser, so the key must be sent to the browser and anyone can copy it from DevTools. It is protected by restrictions on the provider side: allowed websites only (HTTP referrer lock), allowed services only, a daily limit and a budget alert.
2. **Why is the map a client component while the hotel description stays on the server?** Map libraries need `window` and `canvas`, which do not exist on the server, and they are heavy. Text on the server arrives in the first HTML (fast, good for SEO). The map loads afterwards as a small lazy client component.
3. **The traveller denies location permission. What does the page do?** It shows a calm message and a city search box, so the traveller can still find nearby hotels. Location is requested only after a click, explained first, and never stored.
4. **What does geocoding do, and when does a travel site need it?** It turns words ("Calangute Beach", "Pune") into coordinates (lat, lng). We need it when the traveller types a place and we must put it on the map or measure distance to it, such as in our city-search fallback.

## 4. Reflect

What I learned:

- (add 2 or 3 lines in your own words)

Questions for the trainer:

- (add your questions here)
