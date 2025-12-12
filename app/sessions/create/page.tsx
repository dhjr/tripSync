"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CreateSessionPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [userName, setUserName] = useState("");

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!userName.trim()) return;

    setLoading(true);
    try {
      const res = await fetch("/api/session/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // name is optional now for session, but userName is required
        body: JSON.stringify({ userName, name: `${userName}'s Group` }),
      });
      
      if (!res.ok) {
        throw new Error("Failed to create");
      }

      const { session, user } = await res.json();
      
      // Store user identity (localStorage as requested)
      localStorage.setItem(`session_${session.id}_user`, JSON.stringify(user));
      
      router.push(`/sessions/${session.id}`);
    } catch (error) {
      console.error("Failed to create session", error);
      alert("Failed to create session");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-white bg-slate-900">
      <div className="w-full max-w-md p-8 bg-slate-800 rounded-lg shadow-xl">
        <h2 className="text-3xl mb-6 font-bold text-center">Start a Trip Group</h2>
        
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
             <label className="block text-sm font-medium mb-1 text-slate-300">Your Name (Admin)</label>
             <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="Enter your name"
                className="w-full p-3 bg-slate-700 rounded border border-slate-600 focus:border-blue-500 outline-none transition-colors"
                autoFocus
                required
             />
          </div>

          <button
            type="submit"
            disabled={loading || !userName.trim()}
            className="w-full py-4 bg-blue-600 rounded-lg font-bold text-lg hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg mt-4"
          >
            {loading ? "Creating..." : "Create & Start"}
          </button>
        </form>
      </div>
    </div>
  );
}
