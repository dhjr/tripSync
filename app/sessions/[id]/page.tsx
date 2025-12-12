"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { io, Socket } from "socket.io-client";
import { calculateDistance } from "@/lib/utils";

// Dynamically import Map to avoid SSR issues
const SessionMap = dynamic(() => import("@/components/SessionMap"), {
  ssr: false,
  loading: () => <p>Loading Map...</p>,
});

interface User {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
}

export default function SessionPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [sessionData, setSessionData] = useState<{ adminId: string } | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeUsers, setActiveUsers] = useState<User[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const currentUserRef = useRef<User | null>(null);

  // Keep ref in sync with state for event handlers
  useEffect(() => {
    currentUserRef.current = currentUser;
  }, [currentUser]);

  // Unwrap params
  useEffect(() => {
    params.then((p) => {
        setSessionId(p.id);
        // Fetch session details to get adminId
        fetch(`/api/sessions/${p.id}`)
            .then(res => res.json())
            .then(data => setSessionData(data))
            .catch(err => console.error("Failed to fetch session", err));
    });
  }, [params]);

  useEffect(() => {
    if (!sessionId) return;
    
    // 1. Check local storage for user info
    const storedUser = localStorage.getItem(`session_${sessionId}_user`);
    if (!storedUser) {
      router.push(`/sessions/join?sessionId=${sessionId}`);
      return;
    }
    const user = JSON.parse(storedUser);
    setCurrentUser(user);

    // 2. Initialize Socket
    if (!socketRef.current) {
      const socketInited = io(); // Connects to same host
      socketRef.current = socketInited;

      socketInited.on("connect", () => {
        console.log("Socket connected");
        setIsConnected(true);
        socketInited.emit("join-session", sessionId);
      });

      socketInited.on("disconnect", () => {
         console.log("Socket disconnected");
         setIsConnected(false);
      });

      socketInited.on("user-joined", () => {
         const user = currentUserRef.current;
         if (user && user.latitude && user.longitude) {
             socketInited.emit("update-location", {
                 sessionId,
                 userId: user.id,
                 name: user.name,
                 lat: user.latitude,
                 lng: user.longitude
             });
         }
      });

      socketInited.on("session-update", (data: any) => {
        setActiveUsers((prev) => {
             const exists = prev.find(u => u.id === data.userId);
             if (exists) {
                 return prev.map(u => u.id === data.userId ? {...u, latitude: data.lat, longitude: data.lng} : u);
             } else {
                 return [...prev, { id: data.userId, name: data.name || "Unknown", latitude: data.lat, longitude: data.lng }];
             }
        });
      });
    }

    // 3. Watch Location
    if (typeof navigator !== "undefined" && navigator.geolocation) {
      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          setGeoError(null); // Clear error on success
          const { latitude, longitude } = position.coords;
          
          const updatedUser = { ...user, latitude, longitude };
          setCurrentUser(updatedUser);
          
          if (socketRef.current) {
            socketRef.current.emit("update-location", {
              sessionId,
              userId: user.id,
              name: user.name,
              lat: latitude,
              lng: longitude,
            });
          }
        },
        (error) => {
             console.error("Geo Error:", error);
             let msg = error.message;
             if (error.code === 1) msg = "Location Permission Denied. Please allow access.";
             else if (error.code === 2) msg = "Position Unavailable. Check GPS.";
             else if (error.code === 3) msg = "Timeout getting location.";
             setGeoError(msg);
        },
        { 
            enableHighAccuracy: true, 
            timeout: 10000, 
            maximumAge: 0 
        }
      );

      return () => {
        navigator.geolocation.clearWatch(watchId);
        socketRef.current?.disconnect();
        socketRef.current = null;
      };
    } else {
        setGeoError("Geolocation not supported. HTTPS might be required.");
    }
  }, [sessionId, router]);

  if (!sessionId) {
    return <div className="flex items-center justify-center min-h-screen text-white bg-slate-900">Loading Session...</div>;
  }

  const isSecure = typeof window !== "undefined" && window.isSecureContext;

  return (
    <div className="h-screen w-full relative">
      <div className="absolute top-4 left-4 z-[1000] bg-white p-4 rounded shadow text-black max-w-sm w-full">
        <div className="flex justify-between items-center mb-2">
            <h1 className="font-bold text-lg">Group: {sessionId}</h1>
            <span className={`w-3 h-3 rounded-full ${isConnected ? "bg-green-500" : "bg-red-500"}`} title={isConnected ? "Connected" : "Disconnected"}></span>
        </div>
        
        {geoError && (
            <div className="mb-2 p-2 bg-red-100 border border-red-400 text-red-700 text-xs rounded">
                <strong>Location Error:</strong> {geoError}
                {!isSecure && (
                    <div className="mt-1">
                        ⚠️ You are on an insecure connection (HTTP). Location access requires HTTPS or localhost. 
                        See instructions for Chrome Flags.
                    </div>
                )}
            </div>
        )}

        <p className="text-sm border-b pb-2 mb-2">
            Logged in as: <strong>{currentUser?.name || "Connecting..."}</strong>
            {sessionData?.adminId === currentUser?.id && (
                <span className="ml-2 px-1 text-[10px] uppercase font-bold bg-yellow-500 text-black rounded">Admin</span>
            )}
        </p>

        {sessionData?.adminId === currentUser?.id && (
             <button 
                className="w-full text-xs bg-slate-800 text-white px-3 py-2 rounded mb-2 hover:bg-slate-700 transition-colors"
                onClick={() => alert("Settings Panel (Admin Only)")}
             >
                 ⚙️ Session Settings
             </button>
        )}
        
        <div className="mt-4 max-h-40 overflow-y-auto">
            <h3 className="font-semibold text-xs text-gray-500 mb-1">Members ({activeUsers.length})</h3>
            {activeUsers.length === 0 ? (
                <p className="text-xs text-slate-400">No other users active.</p>
            ) : (
                <ul className="space-y-1">
                    {activeUsers.map(u => {
                        const dist = currentUser ? calculateDistance(currentUser.latitude, currentUser.longitude, u.latitude, u.longitude) : 0;
                        return (
                            <li key={u.id} className="text-xs flex justify-between items-center border-b pb-1">
                                <span>{u.name}</span>
                                <span className="text-blue-600 font-mono">{dist} km</span>
                            </li>
                        )
                    })}
                </ul>
            )}
        </div>
        
        <button 
            className="mt-4 text-xs bg-gray-200 px-3 py-2 rounded w-full hover:bg-gray-300 transition-colors"
            onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                alert("Link copied!");
            }}
        >
            Copy Invite Link
        </button>
      </div>

      <SessionMap 
        myLocation={currentUser ? { lat: currentUser.latitude, lng: currentUser.longitude } : null} 
        users={activeUsers.filter(u => u.id !== currentUser?.id)} 
      />
    </div>
  );
}
