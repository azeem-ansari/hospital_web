/** "Dr. Asha Verma" → "AV". */
export function initialsOf(name: string): string {
  const words = name
    .replace(/^(dr|prof|mr|mrs|ms)\.?\s+/i, '')
    .split(/\s+/)
    .filter(Boolean);
  const first = words[0]?.[0] ?? '';
  const last = words.length > 1 ? words[words.length - 1][0] : '';
  return (first + last).toUpperCase();
}

/** Percentage saved, rounded down: (2400, 999) → 58. */
export function savingsPercent(mrp: number, price: number): number {
  return mrp > price ? Math.floor(((mrp - price) / mrp) * 100) : 0;
}

/** Google Maps directions link for a coordinate pair (no API key needed). */
export function directionsUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}
