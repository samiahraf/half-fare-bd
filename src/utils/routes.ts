// Types and fetcher for BRTA Dhaka metro bus route fare data.
// Data source: github.com/imamhossain94/dhaka-metro-area-bus-fare-list
// Extracted from official BRTA fare list (brta.gov.bd).

export type Localized = { bn: string; en: string };

export type Stop = {
  name: Localized;
  distance: number; // km from route start
};

export type Route = {
  code: Localized;
  name: Localized;
  stops: Stop[];
};

export type RouteData = {
  routes: Route[];
};

// Current official fare rate for Dhaka metro non-AC diesel buses.
// Source: Dhaka Metropolitan Passenger & Goods Transport Coordination Committee, 22 Sep 2026.
export const FARE_RATE_PER_KM = 2.7;
export const MINIMUM_FARE = 10;
export const FARE_RATE_SOURCE =
  "https://smartroutebd.com/en/blog/dhaka-bus-fares-2026";
export const FARE_RATE_EFFECTIVE = "22 September 2026";

const DATA_URL =
  "https://raw.githubusercontent.com/imamhossain94/dhaka-metro-area-bus-fare-list/main/web_data/data.json";

// Cache the fetch so repeated calls share one request.
let cache: Promise<RouteData> | null = null;

export function fetchRoutes(): Promise<RouteData> {
  if (!cache) {
    cache = fetch(DATA_URL)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .catch((e) => {
        cache = null; // allow retry on failure
        throw e;
      });
  }
  return cache;
}

export function calcFare(distanceKm: number): number {
  if (distanceKm <= 0) return MINIMUM_FARE;
  return Math.max(MINIMUM_FARE, Math.round(distanceKm * FARE_RATE_PER_KM));
}
