import { format } from 'date-fns';

export function money(value: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
}

export function shortDate(value: string): string {
  return format(new Date(value), 'MMM d, yyyy');
}

export function rideStatusLabel(status: string): string {
  return status
    .split('_')
    .map((part) => part.charAt(0) + part.slice(1).toLowerCase())
    .join(' ');
}
