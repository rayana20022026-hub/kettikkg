"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";

export type Point = [number, number];
export type TrackingMode = "demo" | "gps";

export type RouteWaypoint = {
  id: string;
  name: string;
  coordinates: Point;
  kind?: "gorge" | "destination";
};

type TripProgress = {
  remainingDistanceKm: number;
  remainingDurationMinutes: number;
};

const startIcon = L.divIcon({
  className: "route-map-pin route-map-pin-start",
  html: '<span aria-hidden="true"></span>',
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});
const endIcon = L.divIcon({
  className: "route-map-pin route-map-pin-end",
  html: '<span aria-hidden="true"></span>',
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});
const carIcon = L.divIcon({
  className: "route-map-car",
  html: '<span aria-hidden="true">🚗</span>',
  iconSize: [38, 38],
  iconAnchor: [19, 19],
});

function FitRoute({ coordinates }: { coordinates: Point[] }) {
  const map = useMap();
  useEffect(() => {
    if (coordinates.length > 1) {
      map.fitBounds(coordinates, { padding: [32, 32], maxZoom: 10 });
    }
  }, [coordinates, map]);
  return null;
}

function distanceMeters(first: Point, second: Point) {
  const radians = (degrees: number) => degrees * Math.PI / 180;
  const latitudeDelta = radians(second[0] - first[0]);
  const longitudeDelta = radians(second[1] - first[1]);
  const latitude1 = radians(first[0]);
  const latitude2 = radians(second[0]);
  const haversine = Math.sin(latitudeDelta / 2) ** 2
    + Math.cos(latitude1) * Math.cos(latitude2) * Math.sin(longitudeDelta / 2) ** 2;
  return 6_371_000 * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

function getCumulativeDistances(coordinates: Point[]) {
  const distances = [0];
  for (let index = 1; index < coordinates.length; index += 1) {
    distances.push(distances[index - 1] + distanceMeters(coordinates[index - 1], coordinates[index]));
  }
  return distances;
}

function getPointAtProgress(
  coordinates: Point[],
  cumulativeDistances: number[],
  progressKm: number,
  routeDistanceKm: number,
): Point {
  const geometricDistance = cumulativeDistances[cumulativeDistances.length - 1] || 0;
  const targetDistance = Math.min(1, Math.max(0, progressKm / routeDistanceKm)) * geometricDistance;
  const segmentIndex = cumulativeDistances.findIndex((distance, index) =>
    index > 0 && distance >= targetDistance,
  );
  const index = segmentIndex === -1 ? coordinates.length - 1 : segmentIndex;
  const segmentDistance = cumulativeDistances[index] - cumulativeDistances[index - 1];
  const fraction = segmentDistance === 0 ? 0 : (targetDistance - cumulativeDistances[index - 1]) / segmentDistance;
  return [
    coordinates[index - 1][0] + (coordinates[index][0] - coordinates[index - 1][0]) * fraction,
    coordinates[index - 1][1] + (coordinates[index][1] - coordinates[index - 1][1]) * fraction,
  ];
}

function getProgressAtPosition(
  position: Point,
  coordinates: Point[],
  cumulativeDistances: number[],
  routeDistanceKm: number,
) {
  let nearestDistance = Number.POSITIVE_INFINITY;
  let nearestProgress = 0;

  for (let index = 0; index < coordinates.length - 1; index += 1) {
    const start = coordinates[index];
    const end = coordinates[index + 1];
    const latitudeScale = 111_320;
    const longitudeScale = latitudeScale * Math.cos(((start[0] + end[0]) / 2) * Math.PI / 180);
    const segmentX = (end[1] - start[1]) * longitudeScale;
    const segmentY = (end[0] - start[0]) * latitudeScale;
    const positionX = (position[1] - start[1]) * longitudeScale;
    const positionY = (position[0] - start[0]) * latitudeScale;
    const segmentLengthSquared = segmentX ** 2 + segmentY ** 2;
    const fraction = segmentLengthSquared === 0
      ? 0
      : Math.min(1, Math.max(0, (positionX * segmentX + positionY * segmentY) / segmentLengthSquared));
    const distance = Math.hypot(positionX - segmentX * fraction, positionY - segmentY * fraction);

    if (distance < nearestDistance) {
      nearestDistance = distance;
      const geometricProgress = cumulativeDistances[index]
        + (cumulativeDistances[index + 1] - cumulativeDistances[index]) * fraction;
      const geometricDistance = cumulativeDistances[cumulativeDistances.length - 1] || 1;
      nearestProgress = geometricProgress / geometricDistance * routeDistanceKm;
    }
  }

  return nearestProgress;
}

function splitRoute(
  coordinates: Point[],
  cumulativeDistances: number[],
  progressKm: number,
  routeDistanceKm: number,
) {
  if (progressKm <= 0) return { completed: [] as Point[], remaining: coordinates };
  if (progressKm >= routeDistanceKm) {
    return { completed: coordinates, remaining: [coordinates[coordinates.length - 1]] };
  }

  const splitPoint = getPointAtProgress(coordinates, cumulativeDistances, progressKm, routeDistanceKm);
  const geometricDistance = cumulativeDistances[cumulativeDistances.length - 1] || 0;
  const targetDistance = progressKm / routeDistanceKm * geometricDistance;
  const segmentIndex = cumulativeDistances.findIndex((distance, index) =>
    index > 0 && distance >= targetDistance,
  );
  const index = segmentIndex === -1 ? coordinates.length - 1 : segmentIndex;

  return {
    completed: [...coordinates.slice(0, index), splitPoint],
    remaining: [splitPoint, ...coordinates.slice(index)],
  };
}

export function RouteMapCanvas({
  coordinates,
  from,
  to,
  startLabel,
  endLabel,
  attribution,
  routeDistanceKm,
  routeDurationMinutes,
  waypoints,
  trackingMode,
  onProgress,
  onWaypointReached,
  onTrackingError,
  onTripComplete,
}: {
  coordinates: Point[];
  from: Point;
  to: Point;
  startLabel: string;
  endLabel: string;
  attribution: string;
  routeDistanceKm: number;
  routeDurationMinutes: number;
  waypoints: RouteWaypoint[];
  trackingMode: TrackingMode | null;
  onProgress: (progress: TripProgress) => void;
  onWaypointReached: (message: string) => void;
  onTrackingError: (message: string) => void;
  onTripComplete: () => void;
}) {
  const [carPosition, setCarPosition] = useState<Point | null>(null);
  const [progressKm, setProgressKm] = useState(0);
  const progressRef = useRef(0);
  const visitedWaypoints = useRef(new Set<string>());
  const arrivalAnnounced = useRef(false);
  const callbacks = useRef({ onProgress, onWaypointReached, onTrackingError, onTripComplete });

  const cumulativeDistances = useMemo(() => getCumulativeDistances(coordinates), [coordinates]);
  const split = useMemo(
    () => splitRoute(coordinates, cumulativeDistances, progressKm, routeDistanceKm),
    [coordinates, cumulativeDistances, progressKm, routeDistanceKm],
  );

  useEffect(() => {
    callbacks.current = { onProgress, onWaypointReached, onTrackingError, onTripComplete };
  }, [onProgress, onWaypointReached, onTrackingError, onTripComplete]);

  useEffect(() => {
    if (!trackingMode || coordinates.length < 2) return;

    let animationFrame = 0;
    let lastFrameTime = 0;
    let lastRenderTime = 0;
    let lastProgressUpdate = 0;
    let watchId: number | undefined;
    let simulatedProgress = progressRef.current;

    const reportProgress = (nextProgressKm: number, position: Point, timestamp: number) => {
      const boundedProgress = Math.min(routeDistanceKm, Math.max(progressRef.current, nextProgressKm));
      progressRef.current = boundedProgress;

      if (timestamp - lastRenderTime >= 80 || boundedProgress >= routeDistanceKm) {
        setProgressKm(boundedProgress);
        setCarPosition(position);
        lastRenderTime = timestamp;
      }

      if (timestamp - lastProgressUpdate >= 1000 || boundedProgress >= routeDistanceKm) {
        callbacks.current.onProgress({
          remainingDistanceKm: Math.max(0, routeDistanceKm - boundedProgress),
          remainingDurationMinutes: routeDurationMinutes * Math.max(0, routeDistanceKm - boundedProgress) / routeDistanceKm,
        });
        lastProgressUpdate = timestamp;
      }

      for (const waypoint of waypoints) {
        if (visitedWaypoints.current.has(waypoint.id)) continue;
        if (distanceMeters(position, waypoint.coordinates) > 1800) continue;

        visitedWaypoints.current.add(waypoint.id);
        callbacks.current.onWaypointReached(
          waypoint.kind === "gorge"
            ? `Вы въехали в ${waypoint.name}`
            : waypoint.kind === "destination"
              ? `Вы прибыли в пункт назначения: ${waypoint.name}!`
              : `Вы проезжаете ${waypoint.name}. Осталось ${Math.max(0, Math.round(routeDistanceKm - boundedProgress))} км`,
        );
      }

      const arrived = boundedProgress >= routeDistanceKm - 0.2
        || distanceMeters(position, to) <= 1200;
      if (arrived && !arrivalAnnounced.current) {
        arrivalAnnounced.current = true;
        callbacks.current.onTripComplete();
      }
    };

    if (trackingMode === "demo") {
      setCarPosition(getPointAtProgress(coordinates, cumulativeDistances, simulatedProgress, routeDistanceKm));

      const animate = (timestamp: number) => {
        if (lastFrameTime === 0) lastFrameTime = timestamp;
        const elapsedSeconds = Math.min((timestamp - lastFrameTime) / 1000, 0.25);
        lastFrameTime = timestamp;
        simulatedProgress = Math.min(routeDistanceKm, simulatedProgress + elapsedSeconds * (7200 / 3600));
        const position = getPointAtProgress(coordinates, cumulativeDistances, simulatedProgress, routeDistanceKm);
        reportProgress(simulatedProgress, position, timestamp);

        if (simulatedProgress < routeDistanceKm && !arrivalAnnounced.current) {
          animationFrame = window.requestAnimationFrame(animate);
        }
      };

      animationFrame = window.requestAnimationFrame(animate);
    } else if (navigator.geolocation) {
      watchId = navigator.geolocation.watchPosition(
        ({ coords }) => {
          const position: Point = [coords.latitude, coords.longitude];
          const nextProgress = getProgressAtPosition(
            position,
            coordinates,
            cumulativeDistances,
            routeDistanceKm,
          );
          reportProgress(nextProgress, position, performance.now());
        },
        (geolocationError) => {
          const message = geolocationError.code === geolocationError.PERMISSION_DENIED
            ? "Разрешите доступ к геолокации в настройках браузера."
            : "Не удалось получить геопозицию. Проверьте сигнал GPS и попробуйте ещё раз.";
          callbacks.current.onTrackingError(message);
        },
        { enableHighAccuracy: true, maximumAge: 3000, timeout: 15000 },
      );
    } else {
      callbacks.current.onTrackingError("Геолокация не поддерживается этим браузером.");
    }

    return () => {
      window.cancelAnimationFrame(animationFrame);
      if (watchId !== undefined) navigator.geolocation.clearWatch(watchId);
    };
  }, [coordinates, cumulativeDistances, routeDistanceKm, routeDurationMinutes, to, trackingMode, waypoints]);

  return (
    <div role="region" aria-label={attribution} className="h-full">
      <MapContainer
        center={from}
        zoom={7}
        scrollWheelZoom={false}
        className="route-leaflet-map"
      >
        <TileLayer
          attribution={attribution}
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />
        {split.completed.length > 1 && (
          <Polyline
            positions={split.completed}
            pathOptions={{ className: "route-map-completed", color: "#9CA3AF", weight: 5, opacity: 0.9 }}
          />
        )}
        {split.remaining.length > 1 && (
          <Polyline
            positions={split.remaining}
            pathOptions={{ className: "route-map-neon", color: "#2563EB", weight: 5, opacity: 0.95 }}
          />
        )}
        <Marker position={from} icon={startIcon}><Popup>{startLabel}</Popup></Marker>
        <Marker position={to} icon={endIcon}><Popup>{endLabel}</Popup></Marker>
        {carPosition && <Marker position={carPosition} icon={carIcon}><Popup>Ваше местоположение</Popup></Marker>}
        <FitRoute coordinates={coordinates} />
      </MapContainer>
    </div>
  );
}
