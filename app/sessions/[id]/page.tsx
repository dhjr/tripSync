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
  const [focusLocation, setFocusLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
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
    <div className="h-screen w-full relative bg-slate-900 overflow-hidden">
      {/* Sidebar / Overlay */}
      <div className={`absolute top-4 left-4 right-4 md:right-auto md:w-full md:max-w-sm z-[1000] flex flex-col gap-4 transition-all duration-300 ${isSidebarOpen ? "" : "w-auto"}`}>
        
        {/* Glass Card */}
        <div className="bg-slate-900/90 backdrop-blur-md p-4 md:p-5 rounded-2xl shadow-2xl border border-slate-700/50 text-slate-100 flex flex-col gap-4 transition-all duration-300">
            {/* Header / Toggle Area */}
            <div className="flex justify-between items-start md:items-center border-slate-700/50 gap-2">
                <div className="flex flex-col min-w-0 overflow-hidden">
                    <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Session ID</span>
                    <h1 className="font-bold text-xl tracking-tight text-white font-mono truncate" title={sessionId || ""}>{sessionId}</h1>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                    <div 
                        className={`px-3 py-1 rounded-full text-xs font-bold border ${isConnected ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" : "bg-rose-500/20 text-rose-400 border-rose-500/30"} flex items-center gap-2`}
                    >
                        <span className={`w-2 h-2 rounded-full ${isConnected ? "bg-emerald-400 animate-pulse" : "bg-rose-400"}`}></span>
                        <span className={isSidebarOpen ? "block" : "hidden"}>{isConnected ? "LIVE" : "OFFLINE"}</span>
                    </div>

                    <button 
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 transition-colors border border-slate-700"
                        title={isSidebarOpen ? "Minimize" : "Expand"}
                    >
                        {isSidebarOpen ? "▼" : "▲"}
                    </button>
                </div>
            </div>
            
            {/* Collapsible Content */}
            <div className={`flex flex-col gap-4 transition-all duration-300 overflow-hidden ${isSidebarOpen ? "max-h-[80vh] opacity-100" : "max-h-0 opacity-0"}`}>
            
            {/* Error Message */}
            {geoError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs rounded-lg flex gap-2 items-start">
                    <span>⚠️</span>
                    <div>
                        <strong>Location Error:</strong> {geoError}
                        {!isSecure && (
                            <div className="mt-1 opacity-75">
                                Enable HTTPS for better accuracy.
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Current User Info */}
            <div className="flex items-center justify-between bg-slate-800/50 p-3 rounded-xl border border-slate-700/50">
                <div className="flex items-center gap-3">
                     {/* Avatar for "You" - reuse helper logic concept (inline color gen for UI) */}
                     <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold shadow-lg border-2 border-slate-600">
                         Y
                     </div>
                     <div className="flex flex-col">
                         <span className="text-xs text-slate-400">You are logged in as</span>
                         <span className="text-sm font-bold text-white">{currentUser?.name || "Connecting..."}</span>
                     </div>
                </div>
                {sessionData?.adminId === currentUser?.id && (
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded uppercase tracking-wide">
                        Admin
                    </span>
                )}
            </div>

            {/* Admin Controls */}
            {sessionData?.adminId === currentUser?.id && (
                 <button 
                    className="w-full text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 py-2 rounded-lg border border-slate-700 transition-colors flex items-center justify-center gap-2"
                    onClick={() => alert("Settings Panel (Admin Only)")}
                 >
                     ⚙️ Session Settings
                 </button>
            )}

             {/* Member List */}
            <div className="flex flex-col gap-2">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 px-1">
                    Active Members ({activeUsers.length})
                </h3>
                
                <div className="flex flex-col gap-2 max-h-[30vh] overflow-y-auto pr-1">
                    {activeUsers.length === 0 ? (
                        <p className="text-sm text-slate-500 italic px-2">Waiting for others to join...</p>
                    ) : (
                        activeUsers.map(u => {
                            const dist = currentUser ? calculateDistance(currentUser.latitude, currentUser.longitude, u.latitude, u.longitude) : 0;
                            return (
                                <div 
                                    key={u.id} 
                                    onClick={() => setFocusLocation({ lat: u.latitude, lng: u.longitude })}
                                    className="group flex items-center justify-between p-3 rounded-xl bg-slate-800/30 hover:bg-slate-700/50 border border-transparent hover:border-slate-600 cursor-pointer transition-all duration-200"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-300 border border-slate-600 group-hover:scale-110 transition-transform">
                                            {u.name.charAt(0).toUpperCase()}
                                        </div>
                                        <span className="text-sm font-medium text-slate-200 group-hover:text-white transition-colors">{u.name}</span>
                                    </div>
                                    <div className="flex items-center gap-1 text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded">
                                        📍 {dist} km
                                    </div>
                                </div>
                            )
                        })
                    )}
                </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-2 pt-2 border-t border-slate-700/50">
                <button 
                    className="w-full py-3 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                    onClick={() => {
                        if (currentUser && currentUser.latitude && currentUser.longitude) {
                            setFocusLocation({ lat: currentUser.latitude, lng: currentUser.longitude });
                        } else {
                            alert("Location not found yet.");
                        }
                    }}
                >
                    🎯 Recenter Map
                </button>

                <button 
                    className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl font-semibold text-sm border border-slate-700 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                    onClick={() => {
                        navigator.clipboard.writeText(window.location.href);
                        alert("Link copied!");
                    }}
                >
                    🔗 Copy Invite Link
                </button>
            </div>
            </div>
        </div>
      </div>
 
       <SessionMap 
        myLocation={currentUser ? { lat: currentUser.latitude, lng: currentUser.longitude } : null} 
        users={activeUsers.filter(u => u.id !== currentUser?.id)} 
        focusTarget={focusLocation}
      />
    </div>
  );
}
