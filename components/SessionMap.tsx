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

// Helper to generate deterministic color from string
function stringToColor(str: string) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const c = (hash & 0x00ffffff).toString(16).toUpperCase();
  return "#" + "00000".substring(0, 6 - c.length) + c;
}

function getUserIcon(name: string) {
  const color = stringToColor(name || "Unknown");
  const initial = (name || "?").charAt(0).toUpperCase();
  
  return L.divIcon({
    className: "custom-user-marker",
    html: `<div style="background-color: ${color}; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3); color: white; font-weight: bold; font-family: sans-serif;">${initial}</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16], // Center it
  });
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

      {/* My Location - Keep distinct or use same style? User said "separate icons for different users". 
          Let's make "Me" distinct or at least labeled "You". 
          Let's use the same style but maybe a specific color or just the name. 
          Actually, let's stick to the generated color so I am also "a user". */}
      {myLocation && (
        <Marker position={myLocation} icon={getUserIcon("You")}>
          <Popup>You are here</Popup>
        </Marker>
      )}

      {/* Other Users */}
      {users.map((user) => (
        <Marker 
            key={user.id} 
            position={[user.latitude, user.longitude]}
            icon={getUserIcon(user.name)}
        >
          <Popup>{user.name}</Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
