"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, Suspense } from "react";

function JoinSessionContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialSessionId = (searchParams.get("sessionId") && searchParams.get("sessionId") !== "undefined") 
    ? searchParams.get("sessionId")! 
    : "";

  const [sessionId, setSessionId] = useState(initialSessionId);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    if (!sessionId || !name) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/sessions/${sessionId}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });

      if (!res.ok) throw new Error("Failed to join");

      const user = await res.json();
      
      // Store user info
      localStorage.setItem(`session_${sessionId}_user`, JSON.stringify(user));
      
      router.push(`/sessions/${sessionId}`);
    } catch (error) {
      console.error("Error joining session", error);
      alert("Failed to join session. Please check the ID.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-white bg-slate-900">
      <div className="w-full max-w-md p-8 bg-slate-800 rounded-lg shadow-xl">
        <h2 className="text-3xl mb-6 font-bold text-center">Join Group</h2>
        <form onSubmit={handleJoin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Session ID</label>
            <input
              type="text"
              value={sessionId}
              onChange={(e) => setSessionId(e.target.value)}
              className="w-full p-2 bg-slate-700 rounded border border-slate-600 focus:border-blue-500 outline-none"
              placeholder="Enter Session ID"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Your Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-2 bg-slate-700 rounded border border-slate-600 focus:border-blue-500 outline-none"
              placeholder="Enter your name"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-green-600 rounded font-bold hover:bg-green-500 disabled:opacity-50 transition-colors"
          >
            {loading ? "Joining..." : "Join Group"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function JoinSessionPage() {
  return (
    <Suspense fallback={<div className="text-white text-center p-10">Loading...</div>}>
      <JoinSessionContent />
    </Suspense>
  );
}
