"use client";

import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useRef } from "react";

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

// Helper to generate deterministic color from string
function stringToColor(str: string) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const c = (hash & 0x00ffffff).toString(16).toUpperCase();
  return "#" + "00000".substring(0, 6 - c.length) + c;
}

function getUserIcon(name: string, isMe = false) {
  const color = stringToColor(name || "Unknown");
  const initial = (name || "?").charAt(0).toUpperCase();
  
  const borderColor = isMe ? "#FFD700" : "white"; // Gold for me, white for others
  const shadow = isMe ? "0 0 15px #FFD700" : "0 2px 4px rgba(0,0,0,0.3)"; // Glow for me
  const zIndex = isMe ? 1000 : 1;
  const borderWidth = isMe ? "3px" : "2px";

  return L.divIcon({
    className: "custom-user-marker",
    html: `<div style="background-color: ${color}; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: ${borderWidth} solid ${borderColor}; box-shadow: ${shadow}; color: white; font-weight: bold; font-family: sans-serif;">${initial}</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16], // Center it
  });
}

interface MapProps {
  myLocation: { lat: number; lng: number } | null;
  users: User[];
  focusTarget: { lat: number; lng: number } | null;
}

function MapUpdater({ center }: { center: { lat: number; lng: number } | null }) {
  const map = useMap();
  const hasCentered = useRef(false);
  const lastCenter = useRef<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    if (!center) return;
    
    // Only fly to if we haven't centered yet, OR if the center has changed significantly (e.g. user clicked "Recenter" passing a new object)
    // However, if "center" is just myLocation updating from GPS, we don't want to flyTo every time.
    // The parent should pass a distinct "focusTarget" for explicit moves, and "myLocation" for markers.
    // But currently, the parent passes "focusTarget" to this MapUpdater. 
    
    // Check if it's a new target request
    const isNewTarget = !lastCenter.current || (lastCenter.current.lat !== center.lat || lastCenter.current.lng !== center.lng);
    
    if (isNewTarget) {
         map.flyTo(center, 16, { duration: 1.5 });
         hasCentered.current = true;
         lastCenter.current = center;
    }
  }, [center, map]);
  return null;
}

export default function SessionMap({ myLocation, users, focusTarget }: MapProps) {
  const center = myLocation || { lat: 51.505, lng: -0.09 }; // Default: London

  return (
    <MapContainer
      center={center}
      zoom={13}
      style={{ height: "100%", width: "100%" }}
      zoomControl={false}
      attributionControl={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      
      {/* If focusTarget is provided, fly to it. Otherwise, optionally follow myLocation? 
          Actually, the requester just said "move to their pointer". 
          Let's verify logic:
          - If focusTarget changes, MapUpdater flies there. 
          - But MapUpdater is currently mounted conditionally? No.
          - We need a Ref/Effect to handle the updates.
      */}
      {focusTarget && <MapUpdater center={focusTarget} />}
      {/* Also fly to Start initially? */}
      {!focusTarget && myLocation && <MapUpdater center={myLocation} />}

      {/* My Location */}
      {myLocation && (
        <Marker 
          position={myLocation} 
          icon={getUserIcon("You", true)}
          zIndexOffset={1000} // Ensure on top
        >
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
