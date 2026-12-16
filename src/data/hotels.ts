export interface Hotel { id: string; name: string; city: string; lat: number; lng: number; pricePerNight: number }

export const hotels: Hotel[] = [
  { id: "h1", name: "Seaside Resort", city: "Candolim, Goa", lat: 15.518, lng: 73.7627, pricePerNight: 4500 },
  { id: "h2", name: "Heritage Inn", city: "Panjim, Goa", lat: 15.4989, lng: 73.8278, pricePerNight: 3800 },
  { id: "h3", name: "Palm Grove Resort", city: "Calangute, Goa", lat: 15.5439, lng: 73.7553, pricePerNight: 5200 },
  { id: "h4", name: "Business Inn", city: "Pune", lat: 18.5204, lng: 73.8567, pricePerNight: 3200 },
  { id: "h5", name: "Himalaya Retreat", city: "Manali", lat: 32.2432, lng: 77.1892, pricePerNight: 6000 },
  { id: "h6", name: "Marine Drive Hotel", city: "Mumbai", lat: 18.943, lng: 72.8238, pricePerNight: 7500 },
];
