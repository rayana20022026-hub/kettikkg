// Skeleton loaders for admin pages — shown while server fetches DB data

export function KpiSkeleton() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="adm-kpi-card" style={{ padding: "1.5rem" }}>
          <div className="adm-skeleton" style={{ height: "0.875rem", width: "60%", borderRadius: "0.5rem", marginBottom: "0.75rem" }} />
          <div className="adm-skeleton" style={{ height: "2rem", width: "40%", borderRadius: "0.5rem", marginBottom: "0.5rem" }} />
          <div className="adm-skeleton" style={{ height: "0.75rem", width: "50%", borderRadius: "0.5rem" }} />
        </div>
      ))}
    </div>
  );
}

export function CardsSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%,320px), 1fr))", gap: "1rem" }}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="adm-card" style={{ padding: "1.25rem" }}>
          <div style={{ display: "flex", gap: "0.875rem", alignItems: "center", marginBottom: "1rem" }}>
            <div className="adm-skeleton" style={{ width: "3rem", height: "3rem", borderRadius: "50%", flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <div className="adm-skeleton" style={{ height: "0.875rem", width: "70%", borderRadius: "0.5rem", marginBottom: "0.5rem" }} />
              <div className="adm-skeleton" style={{ height: "0.75rem", width: "50%", borderRadius: "0.5rem" }} />
            </div>
          </div>
          <div className="adm-skeleton" style={{ height: "2.5rem", borderRadius: "0.75rem" }} />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="adm-card" style={{ padding: "1.5rem" }}>
      <div className="adm-skeleton" style={{ height: "1rem", width: "30%", borderRadius: "0.5rem", marginBottom: "1.5rem" }} />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} style={{ display: "flex", gap: "1rem", alignItems: "center", paddingBlock: "0.875rem", borderBottom: i < rows - 1 ? "1px solid var(--adm-border)" : "none" }}>
          <div className="adm-skeleton" style={{ flex: 2, height: "0.875rem", borderRadius: "0.5rem" }} />
          <div className="adm-skeleton" style={{ flex: 1, height: "0.875rem", borderRadius: "0.5rem" }} />
          <div className="adm-skeleton" style={{ flex: 1, height: "0.875rem", borderRadius: "0.5rem" }} />
          <div className="adm-skeleton" style={{ width: "4rem", height: "1.5rem", borderRadius: "999px" }} />
        </div>
      ))}
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div>
      <div style={{ marginBottom: "1.5rem" }}>
        <div className="adm-skeleton" style={{ height: "0.75rem", width: "8rem", borderRadius: "0.5rem", marginBottom: "0.5rem" }} />
        <div className="adm-skeleton" style={{ height: "2rem", width: "16rem", borderRadius: "0.5rem", marginBottom: "0.375rem" }} />
        <div className="adm-skeleton" style={{ height: "0.875rem", width: "12rem", borderRadius: "0.5rem" }} />
      </div>
      <KpiSkeleton />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%,420px), 1fr))", gap: "1.5rem" }}>
        <TableSkeleton rows={3} />
        <TableSkeleton rows={4} />
      </div>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div>
      <div style={{ marginBottom: "1.5rem" }}>
        <div className="adm-skeleton" style={{ height: "0.75rem", width: "8rem", borderRadius: "0.5rem", marginBottom: "0.5rem" }} />
        <div className="adm-skeleton" style={{ height: "2rem", width: "14rem", borderRadius: "0.5rem" }} />
      </div>
      <CardsSkeleton count={6} />
    </div>
  );
}
