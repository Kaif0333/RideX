import { forwardRef } from 'react';

export const MapContainer = forwardRef<HTMLDivElement>((_props, ref) => (
  <div ref={ref} className="absolute inset-0" aria-label="Ride map" />
));

MapContainer.displayName = 'MapContainer';
