"use client";

import { useRouter } from "next/navigation";
import { generateSessionId } from "@/lib/utils";

export default function CreateSessionPage() {
  const router = useRouter();

  function handleCreate() {
    const id = generateSessionId();
    router.push(`/sessions/${id}`);
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-white">
      <h2 className="text-3xl mb-4">Create a Session</h2>
      <button onClick={handleCreate} className="px-4 py-2 bg-blue-600 rounded">
        Generate Session
      </button>
    </div>
  );
}
