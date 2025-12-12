"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isJoining, setIsJoining] = useState(false);
  const [joinId, setJoinId] = useState("");

  const handleCreateSession = async () => {
    const sessionName = prompt("Enter Session Name:");
    if (!sessionName) return;

    const res = await fetch("/api/session/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: sessionName }),
    });

    if (res.ok) {
        const data = await res.json();
        router.push(`/sessions/${data.sessionId}`);
    } else {
        alert("Failed to create session");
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
          <div className="text-right">
              <p className="text-sm text-slate-400">Logged in as</p>
              <p className="font-bold">{session.user?.name}</p>
          </div>
          {session.user?.image && <img src={session.user.image} alt="Avatar" className="w-10 h-10 rounded-full border border-slate-700" />}
      </div>

      <h1 className="text-4xl font-bold mb-8">Dashboard</h1>
      
      <div className="flex flex-col gap-4 w-full max-w-sm">
        <button
          onClick={handleCreateSession}
          className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl font-bold text-lg shadow-lg hover:scale-[1.02] transition-transform"
        >
          + Create New Session
        </button>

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
                     <button 
                        onClick={handleJoinSession}
                        className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 rounded font-bold"
                     >
                         Go
                     </button>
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
