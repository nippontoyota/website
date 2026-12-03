export default function AdminDashboardLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="pb-6 border-b border-[var(--adm-border)] flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-7 w-44 rounded-lg bg-[var(--adm-surface-muted)]" />
          <div className="h-4 w-72 rounded-md bg-[var(--adm-surface-muted)]" />
        </div>
        <div className="h-9 w-28 rounded-lg bg-[var(--adm-surface-muted)]" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map((idx) => (
          <div
            key={idx}
            className="adm-surface rounded-xl p-5 space-y-4 h-44"
          >
            <div className="flex items-center justify-between">
              <div className="h-4 w-20 rounded bg-[var(--adm-surface-muted)]" />
              <div className="h-5 w-16 rounded-full bg-[var(--adm-surface-muted)]" />
            </div>
            <div className="h-16 rounded-lg bg-[var(--adm-surface-muted)]" />
            <div className="h-4 w-3/4 rounded bg-[var(--adm-surface-muted)]" />
          </div>
        ))}
      </div>
    </div>
  );
}
