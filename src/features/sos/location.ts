export interface Position {
  latitude: number
  longitude: number
  accuracyMeters: number | null
}

/** Gives null when the location is off, refused or too slow. It never throws. */
export function getPosition(): Promise<Position | null> {
  if (!('geolocation' in navigator)) return Promise.resolve(null)

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        resolve({
          latitude: coords.latitude,
          longitude: coords.longitude,
          accuracyMeters: coords.accuracy,
        }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 12_000, maximumAge: 10_000 },
    )
  })
}