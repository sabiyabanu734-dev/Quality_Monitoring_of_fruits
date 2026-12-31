export default function StatCard({ title, value, accent = "brand" }) {
  const accentClass =
    {
      brand: "brand-gradient-text",
      fresh: "text-state-fresh",
      warning: "text-state-warning",
      spoiling: "text-state-spoiling",
      spoiled: "text-state-spoiled",
    }[accent] || "text-primary";

  return (
    <div className="glass-panel rounded-3xl p-5 shadow-glass transition-transform duration-300 hover:-translate-y-0.5 sm:p-6">
      <h2 className="text-xs uppercase tracking-[0.2em] text-faint">{title}</h2>
      <p className={`font-display mt-3 text-3xl font-semibold sm:text-4xl ${accentClass}`}>{value}</p>
    </div>
  );
}
