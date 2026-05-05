import { create } from 'zustand';

interface MapState {
  center: [number, number];
  zoom: number;
  setViewport: (center: [number, number], zoom: number) => void;
}

export const useMapStore = create<MapState>((set) => ({
  center: [78.9629, 20.5937],
  zoom: 12,
  setViewport: (center, zoom) => set({ center, zoom }),
}));
