import { getFruitStatus, getStatusTokens, getSensorReadings, getPrediction } from "../../utils/status";
import FreshnessRing from "./FreshnessRing";
import SensorRow from "./SensorRow";

export default function FruitCard({ fruit, fruitImages, selected = false, onSelect }) {
  const status = getFruitStatus(fruit);
  const tokens = getStatusTokens(status);
  const displayName = fruit.fruit_type || fruit.name || fruit.id || "Fruit";
  const imageSrc =
    fruit.image ||
    fruitImages?.[fruit.fruit_type] ||
    "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=600&auto=format&fit=crop";

  const readings = getSensorReadings(fruit);
  const prediction = getPrediction(fruit);

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`w-full rounded-3xl p-5 text-left shadow-glass transition-all duration-300 hover:-translate-y-0.5 ${
        selected ? "glass-panel-strong ring-1 ring-brand-violet/50" : "glass-panel"
      }`}
      style={{ borderColor: selected ? tokens.ring : undefined }}
    >
      <div className="flex items-center gap-4">
        <img
          src={imageSrc}
          alt={displayName}
          className="h-16 w-16 shrink-0 rounded-2xl object-cover ring-1 ring-white/10"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display truncate text-lg font-semibold text-primary">{displayName}</h3>
            <span
              className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${tokens.soft} ${tokens.text}`}
            >
              {status}
            </span>
          </div>
          <p className="mt-1 text-xs text-faint">
            Predicted: <span className="capitalize text-muted">{prediction.predictedStatus || "--"}</span>
          </p>
        </div>
        <FreshnessRing status={status} confidence={prediction.confidence} estimatedDays={prediction.estimatedDays} size={64} />
      </div>

      <div className="mt-4 divide-glass">
        <SensorRow label="🌡 Temperature" value={readings.temperature ?? "--"} unit="°C" />
        <SensorRow label="💧 Humidity" value={readings.humidity ?? "--"} unit="%" />
        <SensorRow label="🫧 CO2" value={readings.co2 ?? "--"} unit="ppm" />
        <SensorRow label="🧪 TVOC" value={readings.tvoc ?? "--"} unit="ppb" />
      </div>
    </button>
  );
}
