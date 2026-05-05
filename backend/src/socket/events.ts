export const EVENTS = {
  RIDE_REQUEST: 'ride:request',
  RIDE_ACCEPTED: 'ride:accepted',
  RIDE_REJECTED: 'ride:rejected',
  RIDE_CANCELLED: 'ride:cancelled',
  RIDE_STATUS_UPDATED: 'ride:status_updated',
  PAYMENT_REQUIRED: 'payment:required',

  DRIVER_LOCATION: 'driver:location',
  DRIVER_ONLINE: 'driver:online',
  DRIVER_OFFLINE: 'driver:offline',

  MESSAGE_SEND: 'message:send',
  MESSAGE_RECEIVED: 'message:received',

  ERROR: 'error',
} as const;

export type EventName = (typeof EVENTS)[keyof typeof EVENTS];
