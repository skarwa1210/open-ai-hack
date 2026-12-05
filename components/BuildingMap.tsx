"use client";

import "leaflet/dist/leaflet.css";
import { CircleMarker, MapContainer, TileLayer, Tooltip } from "react-leaflet";

export default function BuildingMap({ lat, lon, address }: { lat: number; lon: number; address: string }) {
  return (
    <MapContainer
      key={`${lat},${lon}`}
      center={[lat, lon]}
      zoom={17}
      scrollWheelZoom={false}
      className="isolate h-52 w-full rounded-2xl"
    >
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      <CircleMarker center={[lat, lon]} radius={10} pathOptions={{ color: "#047857", fillOpacity: 0.6 }}>
        <Tooltip>{address}</Tooltip>
      </CircleMarker>
    </MapContainer>
  );
}
