export function getDefaultAttendanceConfig() {
  return {
    store_latitude: Number(import.meta.env.VITE_STORE_LATITUDE ?? 10.7769),
    store_longitude: Number(import.meta.env.VITE_STORE_LONGITUDE ?? 106.7009),
    allowed_radius_meters: Number(import.meta.env.VITE_STORE_RADIUS_METERS ?? 200),
    check_in_window_minutes: Number(import.meta.env.VITE_CHECK_IN_WINDOW_MINUTES ?? 15),
  };
}

export function distanceInMeters(latitude1, longitude1, latitude2, longitude2) {
  const radians = (degrees) => degrees * (Math.PI / 180);
  const earthRadius = 6371000;
  const latitudeDelta = radians(latitude2 - latitude1);
  const longitudeDelta = radians(longitude2 - longitude1);
  const value = Math.sin(latitudeDelta / 2) ** 2
    + Math.cos(radians(latitude1)) * Math.cos(radians(latitude2)) * Math.sin(longitudeDelta / 2) ** 2;
  return earthRadius * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value));
}

export function checkLocationWithinRadius(location, config) {
  const distance = distanceInMeters(
    Number(location.latitude),
    Number(location.longitude),
    Number(config.store_latitude ?? config.latitude),
    Number(config.store_longitude ?? config.longitude),
  );
  return {
    distance,
    allowed: distance <= Number(config.allowed_radius_meters ?? config.radius_meters ?? 0),
  };
}
