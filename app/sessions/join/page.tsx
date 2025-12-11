export default function JoinSessionPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-white">
      <h2 className="text-3xl mb-4">Join a Session</h2>
      <input
        placeholder="Enter Session ID"
        className="px-3 py-2 rounded text-black mb-4"
      />
      <button className="px-4 py-2 bg-green-600 rounded">Join</button>
    </div>
  );
}
