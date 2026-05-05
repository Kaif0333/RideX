import { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;

export function useMapbox(container: React.RefObject<HTMLDivElement>, center: [number, number]) {
  const mapRef = useRef<mapboxgl.Map | null>(null);

  useEffect(() => {
    if (!container.current || mapRef.current) return;
    mapRef.current = new mapboxgl.Map({
      container: container.current,
      style: 'mapbox://styles/mapbox/dark-v11',
      center,
      zoom: 13,
      pitch: 45,
      antialias: true,
    });
    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [center, container]);

  return mapRef;
}
