"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CreateSessionPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleCreate() {
    setLoading(true);
    try {
      const res = await fetch("/api/sessions", {
        method: "POST",
      });
      const session = await res.json();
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
      <h2 className="text-3xl mb-4 font-bold">Create a Trip Group</h2>
      <button
        onClick={handleCreate}
        disabled={loading}
        className="px-6 py-3 bg-blue-600 rounded-lg font-semibold hover:bg-blue-500 disabled:opacity-50 transition-colors"
      >
        {loading ? "Creating..." : "Start New Session"}
      </button>
    </div>
  );
}
