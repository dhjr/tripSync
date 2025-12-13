"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isJoining, setIsJoining] = useState(false);
  const [joinId, setJoinId] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [newSessionName, setNewSessionName] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleCreateSession = async () => {
    if (!newSessionName) return;
    setIsLoading(true);

    try {
        const res = await fetch("/api/session/create", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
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

  if (status === "loading") {
      return <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">Loading...</div>;
  }

  if (!session) {
      return (
          <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 p-4 text-center">
              <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-indigo-400 to-emerald-400 bg-clip-text text-transparent mb-4">
                  GroupMapper
              </h1>
              <p className="text-slate-400 mb-8 max-w-md text-lg">
                  Real-time location sharing for groups. Secure, fast, and easy.
              </p>
              <div className="flex gap-4">
                  <Link href="/login" className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 rounded-lg font-bold transition-colors">
                      Login
                  </Link>
                  <Link href="/register" className="px-6 py-3 bg-slate-800 hover:bg-slate-700 rounded-lg font-bold transition-colors border border-slate-700">
                      Register
                  </Link>
              </div>
          </div>
      );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 p-6">
      <div className="absolute top-4 right-4 flex items-center gap-4">
          <div className="text-right hidden sm:block">
              <p className="text-sm text-slate-400">Logged in as</p>
              <p className="font-bold">{session.user?.name}</p>
          </div>
          {session.user?.image && <img src={session.user.image} alt="Avatar" className="w-10 h-10 rounded-full border border-slate-700" />}
          
          <button 
            onClick={() => signOut()}
            className="text-xs bg-red-500/10 text-red-500 border border-red-500/50 px-3 py-2 rounded hover:bg-red-500/20 transition-colors"
          >
            Sign Out
          </button>
      </div>

      <h1 className="text-4xl font-bold mb-8">Dashboard</h1>
      
      <div className="flex flex-col gap-4 w-full max-w-sm">
        {/* Create Session Section */}
        <div className="relative">
             <div className={`transition-all duration-300 overflow-hidden ${isCreating ? "max-h-40 opacity-100" : "max-h-0 opacity-0"}`}>
                 <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 mb-2 flex flex-col gap-2">
                     <input 
                        type="text" 
                        placeholder="Enter Session Name..." 
                        className="w-full bg-slate-800 p-2 rounded border border-slate-700 outline-none focus:border-indigo-500"
                        value={newSessionName}
                        onChange={(e) => setNewSessionName(e.target.value)}
                     />
                     <div className="flex gap-2">
                        <button 
                            onClick={handleCreateSession}
                            disabled={isLoading}
                            className={`flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 rounded font-bold flex items-center justify-center gap-2 ${isLoading ? "opacity-75 cursor-wait" : ""}`}
                        >
                            {isLoading && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                            {isLoading ? "Creating..." : "Create"}
                        </button>
                        <button 
                            onClick={() => setIsCreating(false)}
                            disabled={isLoading}
                            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded font-bold border border-slate-700 disabled:opacity-50"
                        >
                            Cancel
                        </button>
                     </div>
                 </div>
             </div>
             {!isCreating && (
                <button
                  onClick={() => setIsCreating(true)}
                  className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl font-bold text-lg shadow-lg hover:scale-[1.02] transition-transform"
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
                        className="w-full bg-slate-800 p-2 rounded border border-slate-700 outline-none focus:border-indigo-500"
                        value={joinId}
                        onChange={(e) => setJoinId(e.target.value)}
                     />
                     <div className="flex gap-2">
                         <button 
                            onClick={handleJoinSession}
                            className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 rounded font-bold"
                         >
                             Join
                         </button>
                         <button 
                             onClick={() => setIsJoining(false)}
                             className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded font-bold border border-slate-700"
                         >
                             Cancel
                         </button>
                     </div>
                 </div>
            </div>
            {!isJoining && (
                <button
                    onClick={() => setIsJoining(true)}
                    className="w-full py-4 bg-slate-800 border border-slate-700 rounded-xl font-bold text-lg hover:bg-slate-700 transition-colors"
                >
                    Join Existing Session
                </button>
            )}
        </div>
      </div>
    </div>
  );
}
