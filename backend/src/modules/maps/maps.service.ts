import { Client } from '@googlemaps/google-maps-services-js';
import { env } from '../../config/env';
import { redis } from '../../config/redis';
import { AppError } from '../../utils/AppError';

const client = new Client();

export interface LatLng {
  lat: number;
  lng: number;
}

export interface GeocodeResult extends LatLng {
  address: string;
}

export interface DirectionsResult {
  distanceKm: number;
  durationMin: number;
  distanceText: string;
  durationText: string;
  polyline: string;
}

export class MapsService {
  async geocode(address: string): Promise<GeocodeResult> {
    const cacheKey = `geocode:${address.toLowerCase()}`;
    const cached = await redis.get(cacheKey);
    if (cached) return JSON.parse(cached) as GeocodeResult;

    const response = await client.geocode({
      params: { address, key: env.GOOGLE_MAPS_API_KEY },
    });

    const first = response.data.results[0];
    if (!first) {
      throw new AppError('Location not found', 404, 'LOCATION_NOT_FOUND');
    }

    const result: GeocodeResult = {
      address: first.formatted_address,
      lat: first.geometry.location.lat,
      lng: first.geometry.location.lng,
    };
    await redis.setex(cacheKey, 3600, JSON.stringify(result));
    return result;
  }

  async reverseGeocode(lat: number, lng: number): Promise<{ address: string }> {
    const cacheKey = `revgeo:${lat.toFixed(4)}:${lng.toFixed(4)}`;
    const cached = await redis.get(cacheKey);
    if (cached) return JSON.parse(cached) as { address: string };

    const response = await client.reverseGeocode({
      params: { latlng: { lat, lng }, key: env.GOOGLE_MAPS_API_KEY },
    });
    const address = response.data.results[0]?.formatted_address ?? 'Unknown location';
    const result = { address };
    await redis.setex(cacheKey, 3600, JSON.stringify(result));
    return result;
  }

  async getDirections(origin: LatLng, destination: LatLng): Promise<DirectionsResult> {
    const cacheKey = `directions:${origin.lat.toFixed(5)}:${origin.lng.toFixed(5)}:${destination.lat.toFixed(5)}:${destination.lng.toFixed(5)}`;
    const cached = await redis.get(cacheKey);
    if (cached) return JSON.parse(cached) as DirectionsResult;

    const response = await client.directions({
      params: {
        origin: `${origin.lat},${origin.lng}`,
        destination: `${destination.lat},${destination.lng}`,
        key: env.GOOGLE_MAPS_API_KEY,
      },
    });

    const route = response.data.routes[0];
    const leg = route?.legs[0];
    if (!route || !leg?.distance || !leg.duration) {
      throw new AppError('No route found', 404, 'ROUTE_NOT_FOUND');
    }

    const result: DirectionsResult = {
      distanceKm: Number((leg.distance.value / 1000).toFixed(2)),
      durationMin: Math.ceil(leg.duration.value / 60),
      distanceText: leg.distance.text,
      durationText: leg.duration.text,
      polyline: route.overview_polyline.points,
    };
    await redis.setex(cacheKey, 1800, JSON.stringify(result));
    return result;
  }

  async autocomplete(input: string, sessionToken: string) {
    const response = await client.placeAutocomplete({
      params: {
        input,
        sessiontoken: sessionToken,
        key: env.GOOGLE_MAPS_API_KEY,
      },
    });

    return response.data.predictions.map((prediction) => ({
      placeId: prediction.place_id,
      description: prediction.description,
      mainText: prediction.structured_formatting.main_text,
      secondaryText: prediction.structured_formatting.secondary_text,
    }));
  }
}
