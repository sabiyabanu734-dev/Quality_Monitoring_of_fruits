const barColors = {
  cyan: "bg-brand-teal",
  emerald: "bg-state-fresh",
  amber: "bg-state-warning",
  red: "bg-state-spoiled",
};

export default function TrendChart({ title, data, color = "cyan", type = "line" }) {
  const barColor = barColors[color] || "bg-brand-teal";
  const average = data.length ? Math.round(data.reduce((sum, item) => sum + item.value, 0) / data.length) : 0;

  return (
    <div className="glass-panel rounded-3xl p-5 shadow-glass">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-faint">{title}</p>
          <p className="font-display mt-2 text-2xl font-semibold text-primary">{average}</p>
        </div>
      </div>

      {type === "bar" ? (
        <div className="space-y-3">
          {data.map((item) => (
            <div key={item.name} className="space-y-2">
              <div className="flex items-center justify-between text-sm text-muted">
                <span>{item.name}</span>
                <span className="font-mono">{item.value}</span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-white/10">
                <div
                  className={`${barColor} h-full rounded-full transition-all duration-500`}
                  style={{ width: `${Math.min(item.value, 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="glass-panel rounded-2xl p-4">
          <div className="flex items-end gap-2">
            {data.length === 0 ? (
              <p className="text-sm text-faint">No data yet.</p>
            ) : (
              data.map((item) => (
                <div key={item.label} className="flex-1 text-center">
                  <div
                    className={`mx-auto mb-2 w-full rounded-xl ${barColor} transition-all duration-500`}
                    style={{ height: `${Math.max(item.value, 6)}px`, maxHeight: "112px" }}
                  />
                  <div className="truncate text-xs text-faint">{item.label}</div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
