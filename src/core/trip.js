function toRad(value) {
  return (value * Math.PI) / 180;
}

export function distanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Works out the state the UI expects from a raw GPS point:
 * status, next stop name and ETA. Runs on the driver's phone before it writes
 * to Firestore, so public clients only read the live-location document.
 */
export function computeLiveState(bus, route, latitude, longitude, speed = 0) {
  const stops = ((route && route.stops) || [])
    .slice()
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  if (!stops.length) {
    return { status: 'live', nextStopName: bus?.nextStopName || '', etaMinutes: 0 };
  }

  let nearestIndex = 0;
  let nearestDistance = Infinity;
  stops.forEach((stop, index) => {
    const d = distanceKm(latitude, longitude, stop.latitude, stop.longitude);
    if (d < nearestDistance) {
      nearestDistance = d;
      nearestIndex = index;
    }
  });

  let nextIndex = stops.findIndex((stop) => stop.name === bus?.nextStopName);
  if (nextIndex >= 0) {
    const currentStopDistance = distanceKm(
      latitude,
      longitude,
      stops[nextIndex].latitude,
      stops[nextIndex].longitude
    );
    if (currentStopDistance <= 0.25) {
      return { status: 'at_stop', nextStopName: stops[nextIndex].name, etaMinutes: 0 };
    }
    if (bus.status === 'at_stop') nextIndex = Math.min(nextIndex + 1, stops.length - 1);
  } else {
    if (nearestDistance <= 0.25) {
      return { status: 'at_stop', nextStopName: stops[nearestIndex].name, etaMinutes: 0 };
    }
    nextIndex = nearestIndex;
  }
  const nextStop = stops[nextIndex];
  const remaining = distanceKm(latitude, longitude, nextStop.latitude, nextStop.longitude);
  if (remaining <= 0.25) {
    return { status: 'at_stop', nextStopName: nextStop.name, etaMinutes: 0 };
  }
  const kmh = Math.max(Number(speed) || 0, 25);
  const etaMinutes = Math.max(1, Math.min(90, Math.round((remaining / kmh) * 60)));

  return {
    status: Number(speed) < 2 ? 'delayed' : 'live',
    nextStopName: nextStop.name,
    etaMinutes,
  };
}

export function estimateStopArrivals(stops = [], bus = {}) {
  const orderedStops = stops.slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const isRunning = ['live', 'at_stop', 'delayed'].includes(bus.status);
  if (!isRunning) {
    return orderedStops.map((stop) => stop.scheduledTime || 'Not started');
  }

  const location = bus.currentLocation || {};
  let nextIndex = orderedStops.findIndex((stop) => stop.name === bus.nextStopName);
  if (nextIndex < 0 && Number.isFinite(location.latitude) && Number.isFinite(location.longitude)) {
    nextIndex = orderedStops.reduce((closest, stop, index) => {
      if (closest < 0) return index;
      const currentDistance = distanceKm(
        location.latitude,
        location.longitude,
        orderedStops[closest].latitude,
        orderedStops[closest].longitude
      );
      const candidateDistance = distanceKm(
        location.latitude,
        location.longitude,
        stop.latitude,
        stop.longitude
      );
      return candidateDistance < currentDistance ? index : closest;
    }, -1);
  }
  if (nextIndex < 0) nextIndex = 0;

  const speedKmh = Math.max(Number(location.speed) || 25, 25);
  const nextStopEta = Math.max(0, Number(bus.etaMinutes) || 0);
  let cumulativeEta = nextStopEta;

  return orderedStops.map((stop, index) => {
    if (index < nextIndex) return 'Passed';
    if (index === nextIndex) {
      return bus.status === 'at_stop' ? 'At stop' : `~${Math.max(1, Math.ceil(nextStopEta))} min`;
    }

    const previousStop = orderedStops[index - 1];
    cumulativeEta += (distanceKm(
      previousStop.latitude,
      previousStop.longitude,
      stop.latitude,
      stop.longitude
    ) / speedKmh) * 60;
    return `~${Math.max(1, Math.ceil(cumulativeEta))} min`;
  });
}
