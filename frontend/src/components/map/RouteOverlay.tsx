import type mapboxgl from 'mapbox-gl';
import { decode } from '@mapbox/polyline';
import { makeGeoJsonLine } from '../../utils/mapHelpers';

export function drawRoute(map: mapboxgl.Map, polyline: string): number[][] {
  const coordinates = decode(polyline).map(([lat, lng]) => [lng, lat]);
  const source = map.getSource('route');
  if (source && source.type === 'geojson') {
    source.setData(makeGeoJsonLine(coordinates));
    return coordinates;
  }

  map.addSource('route', { type: 'geojson', data: makeGeoJsonLine(coordinates) });
  map.addLayer({
    id: 'route',
    type: 'line',
    source: 'route',
    layout: { 'line-join': 'round', 'line-cap': 'round' },
    paint: { 'line-color': '#ff6b35', 'line-width': 4, 'line-opacity': 0.85 },
  });
  return coordinates;
}
