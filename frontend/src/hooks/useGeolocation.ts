import { useCallback, useEffect, useState } from 'react';

export interface GeoPoint {
  lat: number;
  lng: number;
  heading?: number;
}

export function useGeolocation(track = false) {
  const [location, setLocation] = useState<GeoPoint | null>(null);
  const [error, setError] = useState<string | null>(null);

  const request = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Geolocation is not available');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const point: GeoPoint = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        if (position.coords.heading !== null) point.heading = position.coords.heading;
        setLocation(point);
      },
      (geoError) => setError(geoError.message),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }, []);

  useEffect(() => {
    if (!track || !navigator.geolocation) return;
    const id = navigator.geolocation.watchPosition(
      (position) => {
        const point: GeoPoint = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        if (position.coords.heading !== null) point.heading = position.coords.heading;
        setLocation(point);
      },
      (geoError) => setError(geoError.message),
      { enableHighAccuracy: true, maximumAge: 1000, timeout: 10000 },
    );
    return () => navigator.geolocation.clearWatch(id);
  }, [track]);

  return { location, error, request };
}
