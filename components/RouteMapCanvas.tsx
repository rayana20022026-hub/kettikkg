"use client";

import { useEffect } from "react";
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";

type Point = [number, number];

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

function FitRoute({ coordinates }: { coordinates: Point[] }) {
  const map = useMap();
  useEffect(() => {
    if (coordinates.length > 1) {
      map.fitBounds(coordinates, { padding: [32, 32], maxZoom: 10 });
    }
  }, [coordinates, map]);
  return null;
}

export function RouteMapCanvas({
  coordinates,
  from,
  to,
  startLabel,
  endLabel,
  attribution,
}: {
  coordinates: Point[];
  from: Point;
  to: Point;
  startLabel: string;
  endLabel: string;
  attribution: string;
}) {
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
        <Polyline positions={coordinates} pathOptions={{ color: "#6D28D9", weight: 5, opacity: 0.9 }} />
        <Marker position={from} icon={startIcon}><Popup>{startLabel}</Popup></Marker>
        <Marker position={to} icon={endIcon}><Popup>{endLabel}</Popup></Marker>
        <FitRoute coordinates={coordinates} />
      </MapContainer>
    </div>
  );
}
