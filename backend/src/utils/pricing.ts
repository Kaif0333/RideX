import type { CabType } from '@prisma/client';

interface FareParams {
  distanceKm: number;
  durationMin: number;
  cabType: CabType;
  surgeFactor?: number;
}

interface FareConfig {
  baseFare: number;
  perKm: number;
  perMin: number;
  minFare: number;
}

const CAB_PRICING: Record<CabType, FareConfig> = {
  ECONOMY: { baseFare: 2.5, perKm: 0.9, perMin: 0.1, minFare: 5 },
  COMFORT: { baseFare: 3.5, perKm: 1.3, perMin: 0.15, minFare: 7 },
  XL: { baseFare: 4, perKm: 1.6, perMin: 0.18, minFare: 9 },
  PREMIUM: { baseFare: 6, perKm: 2.5, perMin: 0.25, minFare: 15 },
};

export interface FareBreakdown {
  baseFare: number;
  distanceFare: number;
  surgeFactor: number;
  totalFare: number;
}

export function calculateFare({ distanceKm, durationMin, cabType, surgeFactor = 1.0 }: FareParams): FareBreakdown {
  const config = CAB_PRICING[cabType];
  const baseFare = config.baseFare;
  const distanceFare = distanceKm * config.perKm;
  const timeFare = durationMin * config.perMin;
  const subtotal = baseFare + distanceFare + timeFare;
  const totalFare = Math.max(subtotal * surgeFactor, config.minFare);

  return {
    baseFare: Number(baseFare.toFixed(2)),
    distanceFare: Number((distanceFare + timeFare).toFixed(2)),
    surgeFactor,
    totalFare: Number(totalFare.toFixed(2)),
  };
}

export async function getSurgeFactor(_lat: number, _lng: number): Promise<number> {
  const hour = new Date().getHours();
  const isPeakMorning = hour >= 7 && hour <= 9;
  const isPeakEvening = hour >= 17 && hour <= 20;
  return isPeakMorning || isPeakEvening ? 1.5 : 1.0;
}
