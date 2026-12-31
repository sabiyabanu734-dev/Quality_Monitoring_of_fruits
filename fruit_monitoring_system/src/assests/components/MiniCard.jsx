export default function MiniCard({ title, value, color = "text-primary" }) {
  return (
    <div className="glass-panel rounded-3xl p-5">
      <h3 className="text-sm font-semibold text-muted">{title}</h3>
      <div className={`font-display mt-3 text-3xl font-bold ${color}`}>{value}</div>
    </div>
  );
}
