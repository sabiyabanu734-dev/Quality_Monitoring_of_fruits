// Sample data shaped exactly like what the backend writes to Firestore's
// "sensorData" collection: raw sensor readings (temperature, humidity, co2,
// tvoc) plus the computed spoilage prediction (status, estimatedDays,
// predictedStatus, confidence, totalScore).
export const defaultFruits = [
  {
    id: "AP_0001",
    fruit_type: "Apple",
    temperature: 22,
    humidity: 58,
    co2: 620,
    tvoc: 140,
    status: "fresh",
    totalScore: 1,
    estimatedDays: 6,
    predictedStatus: "fresh",
    confidence: 91,
  },
  {
    id: "BA_0002",
    fruit_type: "Banana",
    temperature: 22,
    humidity: 88,
    co2: 800,
    tvoc: 200,
    status: "spoiling",
    totalScore: 2,
    estimatedDays: 2,
    predictedStatus: "spoiled",
    confidence: 80,
  },
  {
    id: "OR_0003",
    fruit_type: "Orange",
    temperature: 24,
    humidity: 55,
    co2: 700,
    tvoc: 180,
    status: "fresh",
    totalScore: 1,
    estimatedDays: 8,
    predictedStatus: "fresh",
    confidence: 88,
  },
  {
    id: "MA_0004",
    fruit_type: "Mango",
    temperature: 29,
    humidity: 81,
    co2: 1950,
    tvoc: 1180,
    status: "spoiled",
    totalScore: 4,
    estimatedDays: 0,
    predictedStatus: "spoiled",
    confidence: 95,
  },
];

export const defaultAlerts = [
  "⚠ Banana is spoiling — predicted spoiled in 2 days",
  "⚠ Mango has spoiled",
  "⚠ Banana humidity is high (88%)",
];

export const fruitImages = {
  Apple:
    "https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?q=80&w=600&auto=format&fit=crop",
  Banana:
    "https://images.unsplash.com/photo-1603833665858-e61d17a86224?q=80&w=600&auto=format&fit=crop",
  Orange:
    "https://images.unsplash.com/photo-1580052614034-c55d20bfee3b?q=80&w=600&auto=format&fit=crop",
  Mango:
    "https://images.unsplash.com/photo-1553279768-865429fa0078?q=80&w=600&auto=format&fit=crop",
};
