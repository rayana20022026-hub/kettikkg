export default function TripsLoading() {
  return (
    <main aria-busy="true" className="min-h-[calc(100vh-64px)] bg-[var(--background)] px-4 py-8">
      <div className="mx-auto max-w-6xl animate-pulse">
        <div className="grid gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 sm:grid-cols-5">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="h-12 rounded-xl bg-[var(--soft)]" />
          ))}
        </div>
        <div className="mt-8 h-8 w-56 rounded-lg bg-[var(--soft)]" />
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="h-56 rounded-2xl border border-[var(--border)] bg-[var(--card)]" />
          ))}
        </div>
      </div>
    </main>
  );
}
