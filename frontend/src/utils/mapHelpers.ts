import mapboxgl from 'mapbox-gl';
import type { LocationPoint } from '../types';

export function fitLocations(map: mapboxgl.Map, points: LocationPoint[]): void {
  const bounds = new mapboxgl.LngLatBounds();
  points.forEach((point) => bounds.extend([point.lng, point.lat]));
  map.fitBounds(bounds, { padding: 90, duration: 900, maxZoom: 15 });
}

export function makeGeoJsonLine(coordinates: number[][]): GeoJSON.Feature<GeoJSON.LineString> {
  return {
    type: 'Feature',
    properties: {},
    geometry: { type: 'LineString', coordinates },
  };
}
