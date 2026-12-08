// DPUPR Nagekeo Headquarters Coordinate Address: Mbay, Kabupaten Nagekeo, NTT
export const DPUPR_OFFICE = {
  latitude: -8.61111,
  longitude: 121.21833,
  name: "Kantor DPUPR Nagekeo"
};

// Preset locations to make testing GPS status super easy for developers
export const PRESET_TEST_LOCATIONS = [
  { name: "Kantor DPUPR (Dalam Zona)", latitude: -8.61115, longitude: 121.21835 },
  { name: "Kantor Bupati Nagekeo (~1.2 km)", latitude: -8.61981, longitude: 121.22684 },
  { name: "Aesesa Raya (~3.5 km)", latitude: -8.63602, longitude: 121.23512 },
  { name: "Luar Kota Kupang (~240 km)", latitude: -10.1772, longitude: 123.607 },
];

/**
 * Calculates the distance between two GPS coordinates in meters using the Haversine formula
 */
export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3; // Earth's radius in meters
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  const distance = R * c; // in meters
  return Math.round(distance);
}

/**
 * Formats full timestamp standard locale ID
 */
export function formatDateTime(isoString: string): string {
  try {
    const d = new Date(isoString);
    return d.toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  } catch (e) {
    return isoString;
  }
}
