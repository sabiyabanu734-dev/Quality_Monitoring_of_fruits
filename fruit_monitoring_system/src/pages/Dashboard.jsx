import {
  registerNotificationToken,
  subscribeToFruitData,
} from "../services/api";
import { useEffect, useMemo, useState } from "react";


import AlertBox from "../assests/components/AlertBox";
import FreshnessRing from "../assests/components/FreshnessRing";
import FruitCard from "../assests/components/FruitCard";
import StatCard from "../assests/components/StatCard";



import {
  requestFirebaseNotificationPermission,
  onForegroundMessage,
} from "../services/firebase";

import {
  getFruitStatus,
  getSensorReadings,
  getPrediction,
  getStatusTokens,
} from "../utils/status";


// =========================================================
// FRUIT IMAGES
// =========================================================

const fruitImages = {
  Apple:
    "https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?q=80&w=600&auto=format&fit=crop",

  Banana:
    "https://images.unsplash.com/photo-1603833665858-e61d17a86224?q=80&w=600&auto=format&fit=crop",

  Orange:
    "https://images.unsplash.com/photo-1580052614034-c55d20bfee3b?q=80&w=600&auto=format&fit=crop",

  Mango:
    "https://images.unsplash.com/photo-1553279768-865429fa0078?q=80&w=600&auto=format&fit=crop",
};


// =========================================================
// NAVIGATION
// =========================================================

const navItems = [
  {
    key: "overview",
    label: "Home",
  },
  {
    key: "details",
    label: "Fruit Details",
  },
  {
    key: "analytics",
    label: "Analytics",
  },
  {
    key: "profile",
    label: "Profile",
  },
  {
    key: "settings",
    label: "Settings",
  },
];


// =========================================================
// SECTION COPY
// =========================================================

const sectionCopy = {
  overview: {
    title: "Overview",
    body:
      "A live summary of current fruit telemetry, health signals, and quick actions.",
  },

  details: {
    title: "Fruit Details",
    body:
      "Inspect each fruit's raw sensor readings and spoilage prediction in a rich detail view.",
  },

  analytics: {
    title: "Analytics",
    body:
      "Review fruit health distribution and current sensor conditions.",
  },

  profile: {
    title: "Profile",
    body:
      "Account details, logout, and quick status information.",
  },

  settings: {
    title: "Settings",
    body:
      "Control theme, notifications, and dashboard preferences.",
  },
};


// =========================================================
// BUILD ALERTS
// =========================================================

const buildAlerts = (fruitList) => {
  const warnings = [];
  const lifespans = [];

  fruitList.forEach((fruit) => {
    const name =
      fruit.fruit_type ||
      fruit.name ||
      fruit.id ||
      "Fruit";

    const status = getFruitStatus(fruit);

    const {
      humidity,
      co2,
      tvoc,
    } = getSensorReadings(fruit);

    const {
      estimatedDays,
      predictedStatus,
    } = getPrediction(fruit);


    // -----------------------------------------------------
    // SPOILING
    // -----------------------------------------------------

    if (status === "Spoiling") {
      warnings.push({
        kind: "warning",
        message: `⚠ ${name} is spoiling${
          predictedStatus
            ? ` — predicted ${predictedStatus}`
            : ""
        }`,
      });
    }


    // -----------------------------------------------------
    // SPOILED
    // -----------------------------------------------------

    if (status === "Spoiled") {
      warnings.push({
        kind: "warning",
        message: `⚠ ${name} has spoiled`,
      });
    }


    // -----------------------------------------------------
    // HUMIDITY
    // -----------------------------------------------------

    if (Number(humidity) > 80) {
      warnings.push({
        kind: "warning",
        message: `⚠ ${name} humidity is high (${humidity}%)`,
      });
    }


    // -----------------------------------------------------
    // TVOC
    // -----------------------------------------------------

    if (Number(tvoc) > 1000) {
      warnings.push({
        kind: "warning",
        message: `⚠ ${name} TVOC level is high (${tvoc} ppb)`,
      });
    }


    // -----------------------------------------------------
    // CO2
    // -----------------------------------------------------

    if (Number(co2) > 1800) {
      warnings.push({
        kind: "warning",
        message: `⚠ ${name} CO2 level is high (${co2} ppm)`,
      });
    }


    // -----------------------------------------------------
    // SHELF LIFE
    // -----------------------------------------------------

    if (
      estimatedDays !== null &&
      estimatedDays !== undefined &&
      estimatedDays !== ""
    ) {
      const days = Number(estimatedDays);

      if (!Number.isNaN(days)) {
        lifespans.push({
          kind: days <= 1 ? "warning" : "info",

          message:
            days <= 0
              ? `🕒 ${name}: shelf life has run out`
              : `🕒 ${name}: ~${days} day${
                  days === 1 ? "" : "s"
                } of shelf life left`,
        });
      }
    }
  });


  // -------------------------------------------------------
  // REMOVE DUPLICATE ALERTS
  // -------------------------------------------------------

  const seen = new Set();

  return [...warnings, ...lifespans]
    .filter((alert) => {
      if (seen.has(alert.message)) {
        return false;
      }

      seen.add(alert.message);

      return true;
    })
    .slice(0, 8);
};


// =========================================================
// DOWNLOAD FRUIT DATA
// =========================================================

const downloadFruitData = (fruits) => {
  if (!fruits || fruits.length === 0) {
    alert("No fruit data available to download.");
    return;
  }


  const rows = fruits.map((fruit) => {
    const readings = getSensorReadings(fruit);
    const prediction = getPrediction(fruit);

    return {
      ID: fruit.id || "",

      Fruit:
        fruit.fruit_type ||
        fruit.name ||
        "",

      Status:
        getFruitStatus(fruit) || "",

      Temperature:
        readings.temperature ?? "",

      Humidity:
        readings.humidity ?? "",

      CO2:
        readings.co2 ?? "",

      TVOC:
        readings.tvoc ?? "",

      Confidence:
        prediction.confidence ?? "",

      PredictedStatus:
        prediction.predictedStatus ?? "",

      EstimatedDays:
        prediction.estimatedDays ?? "",
    };
  });


  const headers = Object.keys(rows[0]);


  // -------------------------------------------------------
  // CREATE CSV
  // -------------------------------------------------------

  const csv = [
    headers.join(","),

    ...rows.map((row) =>
      headers
        .map((header) => {
          const value = row[header];

          return `"${String(value).replace(/"/g, '""')}"`;
        })
        .join(",")
    ),
  ].join("\n");


  // -------------------------------------------------------
  // DOWNLOAD
  // -------------------------------------------------------

  const blob = new Blob([csv], {
    type: "text/csv;charset=utf-8;",
  });


  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;

  link.download = `fruit-monitoring-data-${new Date()
    .toISOString()
    .slice(0, 10)}.csv`;


  document.body.appendChild(link);

  link.click();

  document.body.removeChild(link);

  URL.revokeObjectURL(url);
};


// =========================================================
// DASHBOARD
// =========================================================

export default function Dashboard({
  user,
  onLogout,
}) {
  // =======================================================
  // STATE
  // =======================================================

  const [fruits, setFruits] = useState([]);

  const [alerts, setAlerts] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");


  // =======================================================
  // PUSH NOTIFICATION STATE
  // =======================================================

  const [pushStatus, setPushStatus] = useState(() => {
    if (typeof Notification === "undefined") {
      return "Push notifications not enabled";
    }

    if (Notification.permission === "granted") {
      return "Push notifications enabled";
    }

    if (Notification.permission === "denied") {
      return "Push notifications blocked";
    }

    return "Push notifications not enabled";
  });


  const [isEnablingPush, setIsEnablingPush] =
    useState(false);


  // =======================================================
  // NAVIGATION STATE
  // =======================================================

  const [activeSection, setActiveSection] =
    useState("overview");


  // =======================================================
  // THEME STATE
  // =======================================================

  const [theme, setTheme] = useState(() => {
    if (typeof window === "undefined") {
      return "dark";
    }

    return (
      localStorage.getItem("fruit-theme") ||
      "dark"
    );
  });


  // =======================================================
  // SELECTED FRUIT
  // =======================================================

  const [selectedFruitId, setSelectedFruitId] =
    useState(null);


  // =======================================================
  // APPLY THEME
  // =======================================================

  useEffect(() => {
    if (typeof document === "undefined") {
      return;
    }

    document.documentElement.classList.toggle(
      "dark",
      theme === "dark"
    );

    document.documentElement.classList.toggle(
      "light",
      theme === "light"
    );

    localStorage.setItem(
      "fruit-theme",
      theme
    );
  }, [theme]);


  // =======================================================
  // LIVE FIREBASE DATA
  // =======================================================

  useEffect(() => {
    const unsubscribe = subscribeToFruitData(
      (data) => {
        if (
          Array.isArray(data) &&
          data.length > 0
        ) {
          setFruits(data);

          setAlerts(buildAlerts(data));


          // -------------------------------------------------
          // KEEP CURRENT FRUIT SELECTED
          // -------------------------------------------------

          setSelectedFruitId((prevId) =>
            data.some(
              (fruit) => fruit.id === prevId
            )
              ? prevId
              : data[0]?.id ?? null
          );


          setError("");
        } else {
          setFruits([]);

          setAlerts([]);

          setSelectedFruitId(null);

          setError(
            "No live data available."
          );
        }

        setLoading(false);
      },

      (err) => {
        console.error(
          "Live data subscription failed:",
          err
        );

        setFruits([]);

        setAlerts([]);

        setSelectedFruitId(null);

        setError(
          "Unable to load live data. Please check the backend or Firebase configuration."
        );

        setLoading(false);
      }
    );


    return () => {
      if (
        typeof unsubscribe === "function"
      ) {
        unsubscribe();
      }
    };
  }, []);


  // =======================================================
  // CHECK PUSH NOTIFICATION PERMISSION
  // =======================================================

  useEffect(() => {
    if (typeof Notification !== "undefined") {
      if (
        Notification.permission === "granted"
      ) {
        setPushStatus(
          "Push notifications enabled"
        );
      } else if (
        Notification.permission === "denied"
      ) {
        setPushStatus(
          "Push notifications blocked"
        );
      }
    }
  }, []);


  // =======================================================
  // ENABLE PUSH NOTIFICATIONS
  // =======================================================

  const handleEnablePushNotifications =
    async () => {
      setIsEnablingPush(true);

      setPushStatus(
        "Enabling push notifications..."
      );


      try {
        const token =
          await requestFirebaseNotificationPermission();

        await registerNotificationToken(token);

        setPushStatus(
          "Push notifications enabled"
        );
      } catch (err) {
        console.warn(
          "FCM setup failed:",
          err
        );

        setPushStatus(
          err?.message ||
            "Notification permission was not granted. Please allow notifications in your browser and try again."
        );
      } finally {
        setIsEnablingPush(false);
      }
    };


  // =======================================================
  // FOREGROUND FCM MESSAGES
  // =======================================================

  useEffect(() => {
    let unsubscribe;

    try {
      unsubscribe = onForegroundMessage(
        (payload) => {
          const title =
            payload?.notification?.title ||
            payload?.data?.title ||
            "Notification";

          const body =
            payload?.notification?.body ||
            payload?.data?.body ||
            payload?.data?.message ||
            "";


          setAlerts((currentAlerts) =>
            [
              {
                kind: "push",

                message: `📩 ${title}: ${body}`,
              },

              ...currentAlerts,
            ].slice(0, 8)
          );
        }
      );
    } catch (err) {
      console.warn(
        "FCM foreground listener unavailable:",
        err
      );
    }


    return () => {
      if (
        typeof unsubscribe === "function"
      ) {
        unsubscribe();
      }
    };
  }, []);


  // =======================================================
  // STATISTICS
  // =======================================================

  const stats = useMemo(() => {
    const fresh = fruits.filter(
      (fruit) =>
        getFruitStatus(fruit) === "Fresh"
    ).length;


    const warning = fruits.filter(
      (fruit) =>
        getFruitStatus(fruit) === "Warning"
    ).length;


    const spoiling = fruits.filter(
      (fruit) =>
        getFruitStatus(fruit) === "Spoiling"
    ).length;


    const spoiled = fruits.filter(
      (fruit) =>
        getFruitStatus(fruit) === "Spoiled"
    ).length;


    // -----------------------------------------------------
    // AVERAGE HELPER
    // -----------------------------------------------------

    const average = (getField) => {
      const values = fruits
        .map((fruit) =>
          Number(
            getField(fruit) ?? NaN
          )
        )
        .filter(
          (value) =>
            !Number.isNaN(value)
        );


      if (!values.length) {
        return 0;
      }


      return Math.round(
        values.reduce(
          (sum, value) =>
            sum + value,
          0
        ) / values.length
      );
    };


    return {
      fresh,

      warning,

      spoiling,

      spoiled,


      avgHumidity: average(
        (fruit) =>
          getSensorReadings(fruit)
            .humidity
      ),


      avgTemperature: average(
        (fruit) =>
          getSensorReadings(fruit)
            .temperature
      ),


      avgCo2: average(
        (fruit) =>
          getSensorReadings(fruit)
            .co2
      ),


      avgTvoc: average(
        (fruit) =>
          getSensorReadings(fruit)
            .tvoc
      ),


      selectedFruit:
        fruits.find(
          (fruit) =>
            fruit.id ===
            selectedFruitId
        ) ||
        fruits[0] ||
        null,
    };
  }, [fruits, selectedFruitId]);


  // =======================================================
  // STATUS DISTRIBUTION
  // =======================================================

  const statusDistribution = useMemo(() => {
    const counts = {
      Fresh: 0,
      Warning: 0,
      Spoiling: 0,
      Spoiled: 0,
    };


    fruits.forEach((fruit) => {
      const status =
        getFruitStatus(fruit) ||
        "Fresh";


      counts[status] =
        (counts[status] || 0) + 1;
    });


    return counts;
  }, [fruits]);


  // =======================================================
  // LIVE STATUS
  // =======================================================

  const liveStatus = loading
    ? "Connecting to live telemetry..."
    : error
    ? "Not receiving live data"
    : "Live telemetry connected";


  // =======================================================
  // SELECTED FRUIT DATA
  // =======================================================

  const selectedStatus =
    stats.selectedFruit
      ? getFruitStatus(
          stats.selectedFruit
        )
      : "Fresh";


  const selectedReadings =
    stats.selectedFruit
      ? getSensorReadings(
          stats.selectedFruit
        )
      : {};


  const selectedPrediction =
    stats.selectedFruit
      ? getPrediction(
          stats.selectedFruit
        )
      : {};


  const selectedTokens =
    getStatusTokens(
      selectedStatus
    );


  const copy =
    sectionCopy[activeSection];


  // =======================================================
  // UI
  // =======================================================

  return (
    <div className="min-h-screen text-primary transition-colors duration-500">
      <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6">
        <div className="grid gap-6 xl:grid-cols-[280px_1fr]">


          {/* =================================================
              SIDEBAR
          ================================================= */}

          <aside className="glass-panel-strong sticky top-6 z-10 rounded-[28px] p-5 shadow-glass">

            {/* BRAND */}

            <div className="mb-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-brand-teal ring-1 ring-white/10">
                IoT Dashboard
              </div>


              <h1 className="font-display mt-6 text-3xl font-semibold">
                Fruit
                <span className="brand-gradient-text">
                  Hub
                </span>
              </h1>


              <p className="mt-2 text-sm leading-6 text-muted">
                Deep analytics, device status,
                and fruit condition insights
                in one place.
              </p>
            </div>


            {/* CONNECTED USER */}

            <div className="glass-panel space-y-2 rounded-3xl p-4">
              <div className="font-semibold text-primary">
                Connected User
              </div>


              <div className="glass-panel-strong mt-3 rounded-2xl p-4">
                <div className="text-xs text-faint">
                  Email
                </div>


                <div className="mt-1 truncate font-medium text-primary">
                  {user?.email ||
                    "Unknown user"}
                </div>
              </div>
            </div>


            {/* NAVIGATION */}

            <nav className="mt-8 space-y-2">
              {navItems.map((item) => (
                <button
                  key={item.key}
                  onClick={() =>
                    setActiveSection(
                      item.key
                    )
                  }
                  className={`w-full rounded-2xl px-4 py-3 text-left text-sm font-medium transition ${
                    activeSection ===
                    item.key
                      ? "glass-panel-strong text-primary ring-1 ring-brand-violet/40"
                      : "text-muted hover:bg-white/5 hover:text-primary"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>


            {/* THEME */}

            <div className="glass-panel mt-8 rounded-3xl p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted">
                  Theme
                </span>


                <button
                  onClick={() =>
                    setTheme(
                      theme === "dark"
                        ? "light"
                        : "dark"
                    )
                  }
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-primary transition hover:bg-white/10"
                >
                  {theme === "dark"
                    ? "Light"
                    : "Dark"}
                </button>
              </div>


              <p className="mt-3 text-xs text-faint">
                Your preferred theme is saved
                for future visits.
              </p>
            </div>
          </aside>


          {/* =================================================
              MAIN CONTENT
          ================================================= */}

          <main className="space-y-6">

            {/* =================================================
                HEADER
            ================================================= */}

            <section className="glass-panel-strong rounded-[28px] p-6 shadow-glass transition-colors duration-500">

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-brand-teal">
                    Dashboard
                  </p>


                  <h2 className="font-display mt-3 text-3xl font-semibold">
                    {copy.title}
                  </h2>


                  <p className="mt-2 max-w-2xl text-sm text-muted">
                    {copy.body}
                  </p>
                </div>


                <div className="grid gap-3 sm:grid-cols-2">

                  {/* LIVE STATUS */}

                  <div className="glass-panel rounded-2xl px-4 py-3 text-sm">
                    <div className="text-xs uppercase tracking-[0.2em] text-faint">
                      Status
                    </div>


                    <div className="mt-2 font-semibold text-primary">
                      {liveStatus}
                    </div>
                  </div>


                  {/* PUSH STATUS */}

                  <div className="glass-panel rounded-2xl px-4 py-3 text-sm">
                    <div className="text-xs uppercase tracking-[0.2em] text-faint">
                      Push
                    </div>


                    <div className="mt-2 font-semibold text-primary">
                      {pushStatus}
                    </div>
                  </div>

                </div>
              </div>
            </section>


            {/* =================================================
                OVERVIEW / HOME
            ================================================= */}

            {activeSection === "overview" && (
              <div className="space-y-6">

                {/* STATUS CARDS */}

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

                  <StatCard
                    title="Fresh"
                    value={stats.fresh}
                    accent="fresh"
                  />


                  <StatCard
                    title="Spoiling"
                    value={stats.spoiling}
                    accent="spoiling"
                  />


                  <StatCard
                    title="Spoiled"
                    value={stats.spoiled}
                    accent="spoiled"
                  />


                  <StatCard
                    title="Warning"
                    value={stats.warning}
                    accent="warning"
                  />

                </div>


                {/* DOWNLOAD DATA */}

                <div className="glass-panel-strong rounded-3xl p-5 shadow-glass">

                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                    <div>
                      <h3 className="text-lg font-semibold text-primary">
                        Fruit Monitoring Data
                      </h3>


                      <p className="mt-1 text-sm text-muted">
                        Download the latest live
                        sensor and prediction data
                        from your monitored fruits.
                      </p>
                    </div>


                    <button
                      onClick={() =>
                        downloadFruitData(
                          fruits
                        )
                      }
                      disabled={
                        fruits.length === 0
                      }
                      className="rounded-2xl px-5 py-3 text-sm font-semibold text-slate-950 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
                      style={{
                        background:
                          "linear-gradient(120deg, #a892ff, #2dd4bf)",
                      }}
                    >
                      ↓ Download Data
                    </button>

                  </div>
                </div>


                {/* RECENT ALERTS */}

                <div className="glass-panel rounded-3xl p-5 shadow-glass">

                  <div className="flex items-center justify-between">

                    <h3 className="text-lg font-semibold">
                      Recent Alerts
                    </h3>


                    <span className="text-xs uppercase tracking-[0.2em] text-faint">
                      Live
                    </span>

                  </div>


                  <div className="mt-4 space-y-3">

                    {loading ? (
                      <p className="text-muted">
                        Waiting for live signals...
                      </p>
                    ) : alerts.length > 0 ? (
                      alerts.map(
                        (
                          alert,
                          index
                        ) => (
                          <AlertBox
                            key={`${alert.message}-${index}`}
                            alert={
                              alert.message
                            }
                            kind={
                              alert.kind
                            }
                          />
                        )
                      )
                    ) : (
                      <p className="text-muted">
                        No alerts detected.
                      </p>
                    )}

                  </div>
                </div>

              </div>
            )}


            {/* =================================================
                FRUIT DETAILS
            ================================================= */}

            {activeSection === "details" && (
              <div className="grid gap-6 xl:grid-cols-[0.95fr_0.9fr]">

                {/* FRUIT CARDS */}

                <div className="space-y-4 sm:grid sm:grid-cols-2 sm:gap-4 sm:space-y-0 xl:grid-cols-2">

                  {fruits.length === 0 ? (
                    <p className="text-muted">
                      No fruit data available yet.
                    </p>
                  ) : (
                    fruits.map((fruit) => (
                      <FruitCard
                        key={fruit.id}
                        fruit={fruit}
                        fruitImages={
                          fruitImages
                        }
                        selected={
                          selectedFruitId ===
                          fruit.id
                        }
                        onSelect={() =>
                          setSelectedFruitId(
                            fruit.id
                          )
                        }
                      />
                    ))
                  )}

                </div>


                {/* SELECTED FRUIT DETAILS */}

                <div className="glass-panel-strong rounded-[28px] p-6 shadow-glass">

                  <div className="flex items-center gap-4">

                    <h3 className="font-display text-xl font-semibold">
                      Details for{" "}
                      {stats.selectedFruit
                        ?.fruit_type ||
                        stats.selectedFruit
                          ?.name ||
                        "Selected fruit"}
                    </h3>

                  </div>


                  {stats.selectedFruit ? (
                    <>
                      {/* FRESHNESS */}

                      <div className="mt-5 flex items-center gap-5">

                        <FreshnessRing
                          status={
                            selectedStatus
                          }
                          confidence={
                            selectedPrediction.confidence
                          }
                          estimatedDays={
                            selectedPrediction.estimatedDays
                          }
                          size={96}
                        />


                        <div>

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ${selectedTokens.soft} ${selectedTokens.text}`}
                          >
                            {selectedStatus}
                          </span>


                          <p className="mt-2 text-sm text-muted">
                            Predicted status:{" "}
                            <span className="font-medium capitalize text-primary">
                              {selectedPrediction.predictedStatus ||
                                "--"}
                            </span>
                          </p>


                          <p className="text-sm text-muted">
                            Confidence:{" "}
                            <span className="font-medium text-primary">
                              {selectedPrediction.confidence ??
                                "--"}
                              %
                            </span>
                          </p>

                        </div>
                      </div>


                      {/* SENSOR READINGS */}

                      <div className="mt-6 grid grid-cols-2 gap-3 text-sm">

                        <div className="glass-panel rounded-2xl p-4">
                          <div className="text-xs text-faint">
                            Temperature
                          </div>

                          <div className="mt-1 font-mono text-lg text-primary">
                            {selectedReadings.temperature ??
                              "--"}
                            °C
                          </div>
                        </div>


                        <div className="glass-panel rounded-2xl p-4">
                          <div className="text-xs text-faint">
                            Humidity
                          </div>

                          <div className="mt-1 font-mono text-lg text-primary">
                            {selectedReadings.humidity ??
                              "--"}
                            %
                          </div>
                        </div>


                        <div className="glass-panel rounded-2xl p-4">
                          <div className="text-xs text-faint">
                            CO2
                          </div>

                          <div className="mt-1 font-mono text-lg text-primary">
                            {selectedReadings.co2 ??
                              "--"}{" "}
                            ppm
                          </div>
                        </div>


                        <div className="glass-panel rounded-2xl p-4">
                          <div className="text-xs text-faint">
                            TVOC
                          </div>

                          <div className="mt-1 font-mono text-lg text-primary">
                            {selectedReadings.tvoc ??
                              "--"}{" "}
                            ppb
                          </div>
                        </div>

                      </div>


                      {/* ACTION */}

                      <div className="glass-panel mt-4 rounded-3xl p-4 text-sm">

                        <p className="font-semibold text-primary">
                          Action
                        </p>


                        <p className="mt-2 text-muted">
                          Monitor this fruit closely
                          and consider moving items
                          that repeatedly trigger high
                          humidity or gas events.
                        </p>

                      </div>
                    </>
                  ) : (
                    <p className="mt-4 text-muted">
                      Select a fruit to see its
                      sensor snapshot.
                    </p>
                  )}

                </div>
              </div>
            )}


            {/* =================================================
                ANALYTICS
            ================================================= */}

            {activeSection === "analytics" && (
              <div className="space-y-6">

                {/* STATUS CARDS */}

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

                  <StatCard
                    title="Fresh"
                    value={stats.fresh}
                    accent="fresh"
                  />


                  <StatCard
                    title="Warning"
                    value={stats.warning}
                    accent="warning"
                  />


                  <StatCard
                    title="Spoiling"
                    value={stats.spoiling}
                    accent="spoiling"
                  />


                  <StatCard
                    title="Spoiled"
                    value={stats.spoiled}
                    accent="spoiled"
                  />

                </div>


                {/* STATUS DISTRIBUTION */}

                <div className="glass-panel-strong rounded-[28px] p-6 shadow-glass">

                  <h3 className="font-display text-xl font-semibold">
                    Fruit Status Distribution
                  </h3>


                  <p className="mt-2 text-sm text-muted">
                    Current distribution of monitored
                    fruits by health status.
                  </p>


                  <div className="mt-6 space-y-5">

                    {/* FRESH */}

                    <div>
                      <div className="mb-2 flex justify-between text-sm">

                        <span className="text-primary">
                          Fresh
                        </span>

                        <span className="text-muted">
                          {
                            statusDistribution.Fresh
                          }
                        </span>

                      </div>


                      <div className="h-3 overflow-hidden rounded-full bg-white/10">

                        <div
                          className="h-full rounded-full bg-state-fresh"
                          style={{
                            width: `${
                              fruits.length
                                ? (statusDistribution.Fresh /
                                    fruits.length) *
                                  100
                                : 0
                            }%`,
                          }}
                        />

                      </div>
                    </div>


                    {/* WARNING */}

                    <div>
                      <div className="mb-2 flex justify-between text-sm">

                        <span className="text-primary">
                          Warning
                        </span>

                        <span className="text-muted">
                          {
                            statusDistribution.Warning
                          }
                        </span>

                      </div>


                      <div className="h-3 overflow-hidden rounded-full bg-white/10">

                        <div
                          className="h-full rounded-full bg-state-warning"
                          style={{
                            width: `${
                              fruits.length
                                ? (statusDistribution.Warning /
                                    fruits.length) *
                                  100
                                : 0
                            }%`,
                          }}
                        />

                      </div>
                    </div>


                    {/* SPOILING */}

                    <div>
                      <div className="mb-2 flex justify-between text-sm">

                        <span className="text-primary">
                          Spoiling
                        </span>

                        <span className="text-muted">
                          {
                            statusDistribution.Spoiling
                          }
                        </span>

                      </div>


                      <div className="h-3 overflow-hidden rounded-full bg-white/10">

                        <div
                          className="h-full rounded-full bg-state-spoiling"
                          style={{
                            width: `${
                              fruits.length
                                ? (statusDistribution.Spoiling /
                                    fruits.length) *
                                  100
                                : 0
                            }%`,
                          }}
                        />

                      </div>
                    </div>


                    {/* SPOILED */}

                    <div>
                      <div className="mb-2 flex justify-between text-sm">

                        <span className="text-primary">
                          Spoiled
                        </span>

                        <span className="text-muted">
                          {
                            statusDistribution.Spoiled
                          }
                        </span>

                      </div>


                      <div className="h-3 overflow-hidden rounded-full bg-white/10">

                        <div
                          className="h-full rounded-full bg-state-spoiled"
                          style={{
                            width: `${
                              fruits.length
                                ? (statusDistribution.Spoiled /
                                    fruits.length) *
                                  100
                                : 0
                            }%`,
                          }}
                        />

                      </div>
                    </div>

                  </div>
                </div>


                {/* SENSOR SUMMARY */}

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

                  <div className="glass-panel rounded-3xl p-5">

                    <div className="text-xs uppercase tracking-[0.2em] text-faint">
                      Avg Temperature
                    </div>

                    <div className="mt-3 text-3xl font-semibold text-primary">
                      {stats.avgTemperature}°C
                    </div>

                  </div>


                  <div className="glass-panel rounded-3xl p-5">

                    <div className="text-xs uppercase tracking-[0.2em] text-faint">
                      Avg Humidity
                    </div>

                    <div className="mt-3 text-3xl font-semibold text-primary">
                      {stats.avgHumidity}%
                    </div>

                  </div>


                  <div className="glass-panel rounded-3xl p-5">

                    <div className="text-xs uppercase tracking-[0.2em] text-faint">
                      Avg CO2
                    </div>

                    <div className="mt-3 text-3xl font-semibold text-primary">
                      {stats.avgCo2}
                    </div>

                    <div className="mt-1 text-xs text-muted">
                      ppm
                    </div>

                  </div>


                  <div className="glass-panel rounded-3xl p-5">

                    <div className="text-xs uppercase tracking-[0.2em] text-faint">
                      Avg TVOC
                    </div>

                    <div className="mt-3 text-3xl font-semibold text-primary">
                      {stats.avgTvoc}
                    </div>

                    <div className="mt-1 text-xs text-muted">
                      ppb
                    </div>

                  </div>

                </div>
              </div>
            )}


            {/* =================================================
                PROFILE
            ================================================= */}

            {activeSection === "profile" && (
              <div className="grid gap-6 lg:grid-cols-[0.9fr_0.9fr]">

                {/* PROFILE */}

                <div className="glass-panel-strong rounded-[28px] p-6 shadow-glass">

                  <h3 className="font-display text-xl font-semibold">
                    Profile
                  </h3>


                  <p className="mt-3 text-muted">
                    This is the signed-in account for
                    secure fruit monitoring.
                  </p>


                  <div className="mt-6 space-y-4 text-sm">

                    <div className="glass-panel rounded-2xl p-4">

                      <div className="text-faint">
                        Email
                      </div>

                      <div className="mt-1 font-medium text-primary">
                        {user?.email ||
                          "Unknown user"}
                      </div>

                    </div>


                    <div className="glass-panel rounded-2xl p-4">

                      <div className="text-faint">
                        Saved preferences
                      </div>

                      <div className="mt-1 font-medium capitalize text-primary">
                        {theme} mode
                      </div>

                    </div>


                    <div className="glass-panel rounded-2xl p-4">

                      <div className="text-faint">
                        Last connected
                      </div>

                      <div className="mt-1 font-medium text-primary">
                        {loading
                          ? "Syncing..."
                          : "Live"}
                      </div>

                    </div>

                  </div>
                </div>


                {/* ACCOUNT ACTIONS */}

                <div className="glass-panel-strong rounded-[28px] p-6 shadow-glass">

                  <h3 className="font-display text-xl font-semibold">
                    Account Actions
                  </h3>


                  <div className="mt-5 space-y-4">

                    <button
                      onClick={onLogout}
                      className="w-full rounded-2xl bg-state-spoiled px-5 py-3 text-sm font-semibold text-slate-950 transition hover:brightness-95"
                    >
                      Sign out of dashboard
                    </button>


                    <button
                      onClick={() =>
                        setActiveSection(
                          "settings"
                        )
                      }
                      className="w-full rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-primary transition hover:bg-white/10"
                    >
                      Open settings
                    </button>

                  </div>
                </div>

              </div>
            )}


            {/* =================================================
                SETTINGS
            ================================================= */}

            {activeSection === "settings" && (
              <div className="grid gap-6 lg:grid-cols-2">

                {/* INTERFACE SETTINGS */}

                <div className="glass-panel-strong rounded-[28px] p-6 shadow-glass">

                  <h3 className="font-display text-xl font-semibold">
                    Interface Settings
                  </h3>


                  <div className="mt-6 space-y-4 text-sm">

                    {/* THEME */}

                    <div className="glass-panel flex items-center justify-between rounded-2xl p-4">

                      <div>

                        <div className="font-semibold text-primary">
                          Theme mode
                        </div>

                        <div className="text-faint">
                          Switch between light and dark.
                        </div>

                      </div>


                      <button
                        onClick={() =>
                          setTheme(
                            theme ===
                              "dark"
                              ? "light"
                              : "dark"
                          )
                        }
                        className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-primary transition hover:bg-white/10"
                      >
                        {theme === "dark"
                          ? "Light"
                          : "Dark"}
                      </button>

                    </div>


                    {/* DATA REFRESH */}

                    <div className="glass-panel rounded-2xl p-4">

                      <div className="font-semibold text-primary">
                        Data refresh
                      </div>

                      <p className="text-muted">
                        Live sensor data refreshes
                        automatically when your
                        backend pushes updates.
                      </p>

                    </div>


                    {/* NOTIFICATIONS */}

                    <div className="glass-panel rounded-2xl p-4">

                      <div className="font-semibold text-primary">
                        Notifications
                      </div>


                      <p className="text-muted">
                        Manage browser notifications
                        and status alerts.
                      </p>


                      <button
                        onClick={
                          handleEnablePushNotifications
                        }
                        disabled={
                          isEnablingPush
                        }
                        className="mt-3 rounded-2xl px-4 py-2 text-sm font-semibold text-slate-950 transition disabled:opacity-60"
                        style={{
                          background:
                            "linear-gradient(120deg, #a892ff, #2dd4bf)",
                        }}
                      >
                        {isEnablingPush
                          ? "Requesting..."
                          : "Enable push notifications"}
                      </button>

                    </div>

                  </div>
                </div>


                {/* SYSTEM SETTINGS */}

                <div className="glass-panel-strong rounded-[28px] p-6 shadow-glass">

                  <h3 className="font-display text-xl font-semibold">
                    System Settings
                  </h3>


                  <div className="mt-6 space-y-4 text-sm text-muted">

                    <div className="glass-panel rounded-2xl p-4">

                      <div className="font-semibold text-primary">
                        Dashboard layout
                      </div>


                      <p>
                        Use the sidebar to switch
                        between views and keep
                        metrics visible at a glance.
                      </p>

                    </div>


                    <div className="glass-panel rounded-2xl p-4">

                      <div className="font-semibold text-primary">
                        Alerts
                      </div>


                      <p>
                        Alerts appear as soon as
                        conditions are detected or
                        FCM notifications arrive.
                      </p>

                    </div>


                    <div className="glass-panel rounded-2xl p-4">

                      <div className="font-semibold text-primary">
                        Profile
                      </div>


                      <p>
                        Edit user information in
                        your auth provider if
                        connected.
                      </p>

                    </div>

                  </div>
                </div>

              </div>
            )}

          </main>
        </div>
      </div>
    </div>
  );
}