"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

export default function Home() {
  const router = useRouter();
  
  // Custom Guest Auth State
  const [user, setUser] = useState<{id: string, name: string} | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);

  // Guest Login Form State
  const [guestName, setGuestName] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Dashboard State
  const [isJoining, setIsJoining] = useState(false);
  const [joinId, setJoinId] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [newSessionName, setNewSessionName] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
      const uId = localStorage.getItem("groupmapper_uid");
      const uName = localStorage.getItem("groupmapper_name");
      if (uId && uName) {
          setUser({ id: uId, name: uName });
          setLoadingUser(false);
      } else {
        // Auto-create guest user
        const randomName = "Guest_" + Math.floor(Math.random() * 10000);
        fetch("/api/user/guest", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: randomName })
        }).then(res => res.json()).then(data => {
            if (data.id) {
                localStorage.setItem("groupmapper_uid", data.id);
                localStorage.setItem("groupmapper_name", data.name);
                setUser(data);
            }
            setLoadingUser(false);
        }).catch(e => {
            console.error(e);
            setLoadingUser(false);
        });
      }
  }, []);

  const handleLogout = () => {
      if (confirm("Are you sure? This will remove your guest session.")) {
        localStorage.removeItem("groupmapper_uid");
        localStorage.removeItem("groupmapper_name");
        setUser(null);
        window.location.reload(); // Reload to trigger auto-login again
      }
  };

  const handleCreateSession = async () => {
    if (!newSessionName || !user) return;
    setIsLoading(true);

    try {
        const res = await fetch("/api/session/create", {
            method: "POST",
            headers: { 
                "Content-Type": "application/json",
                "x-user-id": user.id
            },
            body: JSON.stringify({ name: newSessionName }),
        });

        if (res.ok) {
            const data = await res.json();
            router.push(`/sessions/${data.sessionId}`);
        } else {
            alert("Failed to create session");
            setIsLoading(false);
        }
    } catch (e) {
        console.error(e);
        setIsLoading(false);
    }
  };

  const handleJoinSession = () => {
      if (joinId) {
          router.push(`/sessions/${joinId}`);
      }
  };

  if (loadingUser) {
      return <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">Loading...</div>;
  }

  // Not Logged In -> Show Loading (Auto-login happening)
  if (!user) {
      return (
          <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 p-4 text-center">
             <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
             <p className="text-slate-400">Initializing...</p>
          </div>
      );
  }

  // Logged In -> Dashboard
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 p-6">
      <div className="absolute top-4 right-4 flex items-center gap-4">
          <div className="text-right hidden sm:block">
              <p className="text-sm text-slate-400">Hello,</p>
              <p className="font-bold text-white">{user.name}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-emerald-500 flex items-center justify-center font-bold text-white border border-slate-700">
              {user.name.charAt(0).toUpperCase()}
          </div>
          
          <button 
            onClick={handleLogout}
            className="text-xs bg-red-500/10 text-red-500 border border-red-500/50 px-3 py-2 rounded hover:bg-red-500/20 transition-colors"
          >
            Leave
          </button>
      </div>

      <h1 className="text-4xl font-bold mb-8 text-white">Dashboard</h1>
      
      <div className="flex flex-col gap-4 w-full max-w-sm">
        {/* Create Session Section */}
        <div className="relative">
             <div className={`transition-all duration-300 overflow-hidden ${isCreating ? "max-h-40 opacity-100" : "max-h-0 opacity-0"}`}>
                 <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 mb-2 flex flex-col gap-2">
                     <input 
                        type="text" 
                        placeholder="Enter Session Name..." 
                        className="w-full bg-slate-800 p-2 rounded border border-slate-700 outline-none focus:border-indigo-500 text-white"
                        value={newSessionName}
                        onChange={(e) => setNewSessionName(e.target.value)}
                     />
                     <div className="flex gap-2">
                        <button 
                            onClick={handleCreateSession}
                            disabled={isLoading}
                            className={`flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 rounded font-bold text-white flex items-center justify-center gap-2 ${isLoading ? "opacity-75 cursor-wait" : ""}`}
                        >
                            {isLoading && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                            {isLoading ? "Creating..." : "Create"}
                        </button>
                        <button 
                            onClick={() => setIsCreating(false)}
                            disabled={isLoading}
                            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded font-bold text-slate-300 border border-slate-700 disabled:opacity-50"
                        >
                            Cancel
                        </button>
                     </div>
                 </div>
             </div>
             {!isCreating && (
                <button
                  onClick={() => setIsCreating(true)}
                  className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl font-bold text-lg shadow-lg hover:scale-[1.02] transition-transform text-white"
                >
                  + Create New Session
                </button>
             )}
        </div>

        {/* Join Session Section */}
        <div className="relative">
            <div className={`transition-all duration-300 overflow-hidden ${isJoining ? "max-h-40 opacity-100" : "max-h-0 opacity-0"}`}>
                 <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 mt-2 flex flex-col gap-2">
                     <input 
                        type="text" 
                        placeholder="Enter Session ID..." 
                        className="w-full bg-slate-800 p-2 rounded border border-slate-700 outline-none focus:border-indigo-500 text-white"
                        value={joinId}
                        onChange={(e) => setJoinId(e.target.value)}
                     />
                     <div className="flex gap-2">
                         <button 
                            onClick={handleJoinSession}
                            className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 rounded font-bold text-white"
                         >
                             Join
                         </button>
                         <button 
                             onClick={() => setIsJoining(false)}
                             className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded font-bold text-slate-300 border border-slate-700"
                         >
                             Cancel
                         </button>
                     </div>
                 </div>
            </div>
            {!isJoining && (
                <button
                    onClick={() => setIsJoining(true)}
                    className="w-full py-4 bg-slate-800 border border-slate-700 rounded-xl font-bold text-lg hover:bg-slate-700 transition-colors text-white"
                >
                    Join Existing Session
                </button>
            )}
        </div>
      </div>
    </div>
  );
}
