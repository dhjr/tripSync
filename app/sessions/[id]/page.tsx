interface SessionPageProps {
  params: { id: string };
}

export default function SessionPage({ params }: SessionPageProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-white">
      <h2 className="text-3xl mb-2">Session: {params.id}</h2>
      <p className="opacity-70">
        This is where the map and live updates will go.
      </p>
    </div>
  );
}
