export default function StatCard({ label, value, sublabel, icon: Icon, accent = 'text-signal' }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wide text-muted">{label}</span>
        {Icon && <Icon size={16} className={accent} />}
      </div>
      <p className="mt-3 font-mono text-3xl font-semibold text-ink">{value}</p>
      {sublabel && <p className="mt-1 text-xs text-muted">{sublabel}</p>}
    </div>
  );
}
