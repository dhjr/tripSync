"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();
  const [showJoinInput, setShowJoinInput] = useState(false);
  const [sessionId, setSessionId] = useState("");

  function handleJoinSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (sessionId.trim()) {
      router.push(`/sessions/join?sessionId=${sessionId.trim()}`);
    }
  }

  return (
    <main className="flex flex-col items-center justify-center min-h-screen p-4 bg-slate-900 text-white">
      <h1 className="text-4xl font-bold mb-8 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
        Group Mapper
      </h1>
      
      <div className="flex flex-col gap-4 w-full max-w-sm">
        {/* Create Session Button */}
        <button
          onClick={() => router.push("/sessions/create")}
          className="w-full py-4 text-lg font-semibold bg-blue-600 rounded-lg hover:bg-blue-500 transition-colors shadow-lg"
        >
          Create New Session
        </button>

        {/* Divider */}
        <div className="flex items-center gap-2 text-slate-400 my-2">
          <div className="h-px bg-slate-700 flex-1"></div>
          <span>OR</span>
          <div className="h-px bg-slate-700 flex-1"></div>
        </div>

        {/* Join Session Section */}
        {!showJoinInput ? (
          <button
            onClick={() => setShowJoinInput(true)}
            className="w-full py-4 text-lg font-semibold bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors shadow-lg"
          >
            Join Existing Session
          </button>
        ) : (
          <form onSubmit={handleJoinSubmit} className="flex flex-col gap-2 p-4 bg-slate-800 rounded-lg border border-slate-700 animate-in fade-in zoom-in duration-300">
            <label className="text-sm font-medium text-slate-300">Enter Session ID</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={sessionId}
                onChange={(e) => setSessionId(e.target.value)}
                placeholder="Session ID"
                className="flex-1 p-2 rounded bg-slate-900 border border-slate-600 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                autoFocus
              />
              <button
                type="submit"
                className="px-4 py-2 bg-emerald-600 rounded font-bold hover:bg-emerald-500 transition-colors"
              >
                Go
              </button>
            </div>
            <button
              type="button"
              onClick={() => setShowJoinInput(false)}
              className="text-xs text-slate-500 hover:text-slate-300 self-start mt-1"
            >
              Cancel
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
