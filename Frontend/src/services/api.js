const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

export const fetchFruitData = async () => {
  const response = await fetch(`${API_BASE_URL}/api/sensor-data`);

  if (!response.ok) {
    throw new Error(`Backend error: ${response.status}`);
  }

  const result = await response.json();

  if (!result.success || !Array.isArray(result.data)) {
    throw new Error("Invalid backend response");
  }

  return result.data;
};

export const subscribeToFruitData = (onData, onError) => {
  let stopped = false;
  let timer;
  let fetching = false;

  const updateData = async () => {
    if (stopped || fetching) return;

    fetching = true;

    try {
      const data = await fetchFruitData();
      if (!stopped) onData(data);
    } catch (error) {
      if (!stopped) onError?.(error);
    } finally {
      fetching = false;
    }
  };

  updateData();
  timer = setInterval(updateData, 5000);

  return () => {
    stopped = true;
    clearInterval(timer);
  };
};