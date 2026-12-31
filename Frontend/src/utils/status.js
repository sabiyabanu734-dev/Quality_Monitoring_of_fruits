// Canonical status labels, in ascending order of risk.
export const STATUS_LEVELS = ["Fresh", "Warning", "Spoiling", "Spoiled"];

const normalize = (raw) => {
  const value = String(raw || "").trim().toLowerCase();
  if (value === "spoiled") return "Spoiled";
  if (value === "spoiling") return "Spoiling";
  if (value === "warning" || value === "ripening") return "Warning";
  if (value === "fresh") return "Fresh";
  return "";
};

// Reads the raw status your backend writes (e.g. "Banana status" / "Predicted status")
// falling back through older/demo field names for compatibility.
export const getRawStatus = (fruit) =>
  fruit.status ??
  fruit.predictedStatus ??
  fruit.predicted_status ??
  fruit.freshness_status ??
  fruit.Freshness_status ??
  "";

export const getFruitStatus = (fruit) => {
  const direct = normalize(getRawStatus(fruit));
  if (direct) return direct;

  // No explicit status field — fall back to threshold-based inference
  // using whichever sensor fields are present (real or demo schema).
  const co2 = Number(fruit.co2 ?? fruit.eco2_level ?? fruit.eco2 ?? fruit.eCO2 ?? 0);
  const tvoc = Number(fruit.tvoc ?? fruit.gas_tvoc ?? fruit.gas ?? fruit.tvoc_ppm ?? 0);
  const humidity = Number(fruit.humidity ?? fruit.sensor_humidity ?? 0);
  const spoilage = Number(fruit.spoilage_level ?? fruit.spoilage ?? 0);

  if (spoilage >= 90) return "Spoiled";
  if (spoilage >= 70 || humidity > 80 || tvoc > 1000 || co2 > 1800) return "Spoiling";
  if (spoilage >= 40 || humidity > 65 || tvoc > 700 || co2 > 1200) return "Warning";
  return "Fresh";
};

export const getSensorReadings = (fruit) => ({
  temperature: fruit.temperature ?? fruit.sensor_temperature ?? fruit.temp ?? null,
  humidity: fruit.humidity ?? fruit.sensor_humidity ?? null,
  co2: fruit.co2 ?? fruit.eco2_level ?? fruit.eco2 ?? fruit.eCO2 ?? null,
  tvoc: fruit.tvoc ?? fruit.gas_tvoc ?? fruit.gas ?? fruit.tvoc_ppm ?? null,
});

export const getPrediction = (fruit) => ({
  estimatedDays: fruit.estimatedDays ?? fruit.estimated_days ?? fruit.remainingDays ?? null,
  predictedStatus: normalize(
    fruit.predictedStatus ?? fruit.predicted_status ?? getRawStatus(fruit)
  ) || null,
  confidence: fruit.confidence ?? fruit.confidence_score ?? null,
  totalScore: fruit.totalScore ?? fruit.total_score ?? fruit.score ?? null,
});

export const statusTokens = {
  Fresh: { text: "text-state-fresh", bg: "bg-state-fresh", ring: "#6EE7B7", soft: "bg-state-fresh/15" },
  Warning: { text: "text-state-warning", bg: "bg-state-warning", ring: "#FBBF24", soft: "bg-state-warning/15" },
  Spoiling: { text: "text-state-spoiling", bg: "bg-state-spoiling", ring: "#FB923C", soft: "bg-state-spoiling/15" },
  Spoiled: { text: "text-state-spoiled", bg: "bg-state-spoiled", ring: "#F87171", soft: "bg-state-spoiled/15" },
  Unknown: { text: "text-faint", bg: "bg-slate-500", ring: "#94A3B8", soft: "bg-slate-500/15" },
};

export const getStatusTokens = (status) => statusTokens[status] || statusTokens.Unknown;
