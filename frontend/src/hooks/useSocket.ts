import { useEffect } from 'react';
import { io, type Socket } from 'socket.io-client';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';
import { useRideStore } from '../store/rideStore';
import { useDriverStore } from '../store/driverStore';
import type { RideDriver, RideRequest } from '../types';

interface ServerError {
  message?: string;
}

let socket: Socket | null = null;

export function useSocket(): Socket | null {
  const { accessToken, isAuthenticated, user } = useAuthStore();
  const { setDriver, setDriverLocation, setPhase, setRideId, setPayment } = useRideStore();
  const { setPendingRequest, setActiveRideId } = useDriverStore();

  useEffect(() => {
    if (!isAuthenticated || !accessToken) return;

    socket = io(import.meta.env.VITE_SOCKET_URL, {
      auth: { token: accessToken },
      transports: ['websocket'],
    });

    socket.on('ride:accepted', (data: { ride: { id: string }; driver: RideDriver }) => {
      setDriver(data.driver);
      setRideId(data.ride.id);
      setPhase('driver_found');
      toast.success(`${data.driver.name} is on the way`);
    });

    socket.on('ride:request', (data: RideRequest) => {
      setPendingRequest(data);
      toast.success('New ride request');
    });

    socket.on('ride:status_updated', ({ status, ride }: { status: string; ride: { id: string } }) => {
      setRideId(ride.id);
      if (status === 'DRIVER_ARRIVED') setPhase('driver_arriving');
      if (status === 'IN_PROGRESS') setPhase('in_progress');
      if (status === 'COMPLETED') setPhase('completed');
    });

    socket.on('payment:required', (data: { rideId: string; amount: number; clientSecret: string }) => {
      setRideId(data.rideId);
      setPayment({ clientSecret: data.clientSecret, amount: data.amount });
    });

    socket.on('driver:location', (loc: { lat: number; lng: number; heading?: number }) => {
      setDriverLocation(loc);
    });

    socket.on('ride:cancelled', ({ reason }: { reason?: string }) => {
      setPhase('idle');
      setPendingRequest(null);
      setActiveRideId(null);
      toast.error(reason ?? 'Ride was cancelled');
    });

    socket.on('error', (err: ServerError) => toast.error(err.message ?? 'Socket error'));

    return () => {
      socket?.disconnect();
      socket = null;
    };
  }, [accessToken, isAuthenticated, user?.id, setActiveRideId, setDriver, setDriverLocation, setPayment, setPendingRequest, setPhase, setRideId]);

  return socket;
}

export function getSocket(): Socket | null {
  return socket;
}
