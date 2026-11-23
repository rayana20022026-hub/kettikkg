export default function CreateTripLoading() {
  return (
    <main aria-busy="true" className="min-h-[calc(100vh-64px)] bg-[var(--background)] px-4 py-10">
      <div className="mx-auto max-w-4xl animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 sm:p-8">
        <div className="h-9 w-64 rounded-lg bg-[var(--soft)]" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 8 }, (_, index) => (
            <div key={index} className="h-12 rounded-xl bg-[var(--soft)]" />
          ))}
        </div>
        <div className="mt-6 h-24 rounded-xl bg-[var(--soft)]" />
        <div className="mt-6 h-12 rounded-xl bg-[var(--soft)]" />
      </div>
    </main>
  );
}
