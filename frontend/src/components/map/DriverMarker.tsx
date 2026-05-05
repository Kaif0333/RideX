export function createDriverMarkerElement(): HTMLDivElement {
  const el = document.createElement('div');
  el.className = 'driver-marker active';
  return el;
}
