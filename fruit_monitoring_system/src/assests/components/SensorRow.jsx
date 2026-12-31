export default function SensorRow({ label, value, unit = "" }) {
  return (
    <div className="flex items-center justify-between border-b border-white/5 py-2 text-sm last:border-b-0">
      <span className="text-muted">{label}</span>
      <span className="font-mono font-medium text-primary">
        {value}
        {unit ? <span className="ml-1 text-faint">{unit}</span> : null}
      </span>
    </div>
  );
}
