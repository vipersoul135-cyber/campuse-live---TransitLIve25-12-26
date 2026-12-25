import React, { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';

const STOP_COLORS = {
  completed: '#27AE60',
  current: '#E67E22',
  upcoming: '#6A11CB',
};

export default function NativeBusMap({ bus, routeStops = [], coords, onStopPress }) {
  const mapRef = useRef(null);
  const fittedLocationRef = useRef(false);
  const [mapReady, setMapReady] = useState(false);
  const orderedStops = useMemo(
    () => routeStops.slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    [routeStops]
  );
  const polyCoords = orderedStops.map((stop) => ({ latitude: stop.latitude, longitude: stop.longitude }));
  const activeTrip = ['live', 'at_stop', 'delayed'].includes(bus?.status);
  const currentIndex = activeTrip
    ? orderedStops.findIndex((stop) => stop.name === bus?.nextStopName)
    : -1;

  useEffect(() => {
    if (!mapReady || polyCoords.length === 0) return;
    if (coords && fittedLocationRef.current) return;
    const fitCoords = coords ? [...polyCoords, coords] : polyCoords;
    if (fitCoords.length < 2) return;
    if (coords) fittedLocationRef.current = true;
    mapRef.current?.fitToCoordinates(fitCoords, {
      edgePadding: { top: 48, right: 48, bottom: 64, left: 48 },
      animated: false,
    });
  }, [mapReady, routeStops, coords]);

  return (
    <MapView
      ref={mapRef}
      style={StyleSheet.absoluteFill}
      initialRegion={{
        latitude: polyCoords.length ? polyCoords[0].latitude : coords.latitude,
        longitude: polyCoords.length ? polyCoords[0].longitude : coords.longitude,
        latitudeDelta: 0.5,
        longitudeDelta: 0.5,
      }}
      showsUserLocation={false}
      onMapReady={() => setMapReady(true)}
    >
      {polyCoords.length > 1 && <Polyline coordinates={polyCoords} strokeColor="#6A11CB" strokeWidth={4} />}
      {orderedStops.map((stop, index) => {
        const status = currentIndex < 0 ? 'upcoming' : index < currentIndex ? 'completed' : index === currentIndex ? 'current' : 'upcoming';
        const color = STOP_COLORS[status];
        const details = [status === 'current' ? 'Next stop' : status, stop.scheduledTime].filter(Boolean).join(' · ');
        return (
          <Marker
            key={stop.id || `${stop.name}-${index}`}
            coordinate={{ latitude: stop.latitude, longitude: stop.longitude }}
            zIndex={2}
            title={stop.name}
            description={details}
            onPress={() => onStopPress?.(stop)}
            tracksViewChanges={false}
          >
            <View style={[styles.stopMarker, { backgroundColor: color }]}>
              <View style={styles.stopMarkerCenter} />
            </View>
          </Marker>
        );
      })}
      {bus?.currentLocation && coords && (
        <Marker coordinate={coords} zIndex={1} title={`${bus.name || 'Bus'} · GPS`} description={bus.nextStopName || ''} pinColor="#E74C3C" />
      )}
    </MapView>
  );
}

const styles = StyleSheet.create({
  stopMarker: { width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff', elevation: 4 },
  stopMarkerCenter: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#fff' },
});
