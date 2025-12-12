"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function createSession() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/session/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "New Session" }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to create session");
      }

      const data = await res.json();
      // Redirect to session page with the id
      router.push(`/sessions/${data.session.id}`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex flex-col items-center justify-center min-h-screen p-4">
      <button
        onClick={createSession}
        disabled={loading}
        className="px-6 py-3 bg-blue-600 rounded text-white disabled:opacity-50"
      >
        {loading ? "Creating..." : "Create Session"}
      </button>

      {error && <p className="mt-4 text-red-500">Error: {error}</p>}
    </main>
  );
}
