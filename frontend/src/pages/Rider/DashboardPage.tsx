import { useCallback, useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import gsap from 'gsap';
import toast from 'react-hot-toast';
import { Menu } from 'lucide-react';
import { BottomSheet } from '../../components/layout/BottomSheet';
import LocationSearch from '../../components/map/LocationSearch';
import CabSelector from '../../components/ride/CabSelector';
import DriverCard from '../../components/ride/DriverCard';
import ActiveRideOverlay from '../../components/ride/ActiveRideOverlay';
import { createDriverMarkerElement } from '../../components/map/DriverMarker';
import { drawRoute } from '../../components/map/RouteOverlay';
import { getEstimate, createRide, cancelRide as cancelRideApi } from '../../api/rides.api';
import { useAuthStore } from '../../store/authStore';
import { useRideStore } from '../../store/rideStore';
import { useSocket } from '../../hooks/useSocket';
import { fitLocations } from '../../utils/mapHelpers';

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;

export default function DashboardPage() {
  useSocket();
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const driverMarkerRef = useRef<mapboxgl.Marker | null>(null);
  const { user } = useAuthStore();
  const { phase, pickup, dropoff, selectedCabType, estimate, driver, driverLocation, rideId, payment, setPhase, setEstimate, setRideId, reset } = useRideStore();
  const [loadingEstimate, setLoadingEstimate] = useState(false);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    if (!mapContainer.current || map.current) return;
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/dark-v11',
      center: [78.9629, 20.5937],
      zoom: 12,
      pitch: 45,
      bearing: -17.6,
      antialias: true,
    });
    map.current.addControl(new mapboxgl.GeolocateControl({ positionOptions: { enableHighAccuracy: true }, trackUserLocation: true }));
    map.current.on('load', () => {
      const layers = map.current?.getStyle().layers ?? [];
      const labelLayer = layers.find((layer) => layer.type === 'symbol' && Boolean(layer.layout?.['text-field']))?.id;
      if (map.current?.getSource('composite')) {
        map.current.addLayer({
          id: '3d-buildings',
          source: 'composite',
          'source-layer': 'building',
          filter: ['==', 'extrude', 'true'],
          type: 'fill-extrusion',
          minzoom: 15,
          paint: { 'fill-extrusion-color': '#1a1a2e', 'fill-extrusion-height': ['get', 'height'], 'fill-extrusion-base': ['get', 'min_height'], 'fill-extrusion-opacity': 0.7 },
        }, labelLayer);
      }
    });
    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, []);

  const fetchEstimate = useCallback(async () => {
    if (!pickup || !dropoff) return;
    setLoadingEstimate(true);
    try {
      const result = await getEstimate({ pickupLat: pickup.lat, pickupLng: pickup.lng, dropoffLat: dropoff.lat, dropoffLng: dropoff.lng, cabType: selectedCabType });
      setEstimate(result);
      setPhase('viewing_estimate');
      if (map.current) {
        drawRoute(map.current, result.polyline);
        fitLocations(map.current, [pickup, dropoff]);
      }
    } catch {
      toast.error('Route estimate failed. Google Maps credentials are required.');
    } finally {
      setLoadingEstimate(false);
    }
  }, [dropoff, pickup, selectedCabType, setEstimate, setPhase]);

  useEffect(() => {
    if (pickup && dropoff) void fetchEstimate();
  }, [fetchEstimate, pickup, dropoff]);

  useEffect(() => {
    if (!driverLocation || !map.current) return;
    if (driverMarkerRef.current) {
      const current = driverMarkerRef.current.getLngLat();
      const target = { lat: current.lat, lng: current.lng };
      gsap.to(target, {
        lat: driverLocation.lat,
        lng: driverLocation.lng,
        duration: 1.2,
        onUpdate: () => driverMarkerRef.current?.setLngLat([target.lng, target.lat]),
      });
    } else {
      driverMarkerRef.current = new mapboxgl.Marker({ element: createDriverMarkerElement(), rotation: driverLocation.heading ?? 0 }).setLngLat([driverLocation.lng, driverLocation.lat]).addTo(map.current);
    }
  }, [driverLocation]);

  async function bookRide() {
    if (!pickup || !dropoff || !estimate) return;
    setBooking(true);
    try {
      const ride = await createRide({
        pickupAddress: pickup.address,
        pickupLat: pickup.lat,
        pickupLng: pickup.lng,
        dropoffAddress: dropoff.address,
        dropoffLat: dropoff.lat,
        dropoffLng: dropoff.lng,
        cabType: selectedCabType,
        estimatedDistance: estimate.distanceKm,
        estimatedDuration: estimate.durationMin,
        baseFare: estimate.baseFare,
        distanceFare: estimate.distanceFare,
        surgeFactor: estimate.surgeFactor,
        totalFare: estimate.totalFare,
      });
      setRideId(ride.id);
      setPhase('searching_driver');
      toast.success('Looking for a driver');
    } catch {
      toast.error('Booking failed');
    } finally {
      setBooking(false);
    }
  }

  async function cancelRide() {
    if (!rideId) return;
    try {
      await cancelRideApi(rideId, 'Cancelled by rider');
      reset();
    } catch {
      toast.error('Cancel failed');
    }
  }

  return (
    <div className="relative h-screen w-full overflow-hidden">
      <div ref={mapContainer} className="absolute inset-0" />
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-32" style={{ background: 'linear-gradient(to bottom, rgba(8,8,16,0.95), transparent)' }} />
      <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between p-5">
        <div className="flex items-center gap-3">
          <img className="h-11 w-11 rounded-full" src={user?.avatarUrl ?? `https://api.dicebear.com/7.x/initials/svg?seed=${user?.name ?? 'RideX'}`} alt={user?.name ?? 'Rider'} />
          <div><p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Welcome back</p><p className="font-bold">{user?.name}</p></div>
        </div>
        <button className="glass grid h-11 w-11 place-items-center rounded-full" aria-label="Menu"><Menu size={19} /></button>
      </div>
      <BottomSheet>
        {(phase === 'idle' || phase === 'selecting_location' || phase === 'viewing_estimate') && (
          <div>
            <h2 className="mb-5 text-2xl font-black">Go anywhere</h2>
            <LocationSearch />
            {pickup && dropoff && (
              <>
                <CabSelector estimate={estimate} isLoading={loadingEstimate} />
                {estimate && <button onClick={() => void bookRide()} disabled={booking} className="mt-4 w-full rounded-2xl py-4 text-lg font-bold" style={{ background: 'var(--accent-orange)', color: 'white' }}>{booking ? 'Booking...' : `Book ${selectedCabType}`}</button>}
              </>
            )}
          </div>
        )}
        {phase === 'searching_driver' && (
          <div className="py-8 text-center">
            <div className="skeleton mx-auto mb-5 h-16 w-16 rounded-full" />
            <h3 className="mb-2 text-xl font-bold">Finding your driver</h3>
            <p style={{ color: 'var(--text-secondary)' }}>Requests are broadcasting to matching online drivers.</p>
            <button onClick={() => void cancelRide()} className="mt-6 rounded-xl px-6 py-3" style={{ border: '1px solid var(--border)' }}>Cancel</button>
          </div>
        )}
        {['driver_found', 'driver_arriving', 'in_progress'].includes(phase) && driver && <DriverCard driver={driver} phase={phase} onCancel={phase === 'driver_found' ? cancelRide : undefined} />}
        {(phase === 'completed' || phase === 'payment' || payment) && rideId && <ActiveRideOverlay rideId={rideId} onDone={reset} />}
      </BottomSheet>
    </div>
  );
}
