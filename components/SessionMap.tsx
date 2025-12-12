"use client";

import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect } from "react";

// Fix for default marker icon in Next.js
// @ts-expect-error
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

interface User {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
}

interface MapProps {
  myLocation: { lat: number; lng: number } | null;
  users: User[];
}

function MapUpdater({ center }: { center: { lat: number; lng: number } }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, map.getZoom());
  }, [center, map]);
  return null;
}

export default function SessionMap({ myLocation, users }: MapProps) {
  const center = myLocation || { lat: 51.505, lng: -0.09 }; // Default: London

  return (
    <MapContainer
      center={center}
      zoom={13}
      style={{ height: "100%", width: "100%" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      
      {myLocation && <MapUpdater center={myLocation} />}

      {/* My Location */}
      {myLocation && (
        <Marker position={myLocation}>
          <Popup>You are here</Popup>
        </Marker>
      )}

      {/* Other Users */}
      {users.map((user) => (
        <Marker key={user.id} position={[user.latitude, user.longitude]}>
          <Popup>{user.name}</Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
