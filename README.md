# Fruit Quality Monitoring System

An IoT-based banana freshness monitoring system. An ESP32 reads temperature,
humidity, eCO2, and TVOC values, sends them to a Node.js API, and stores the
readings in Firebase Firestore. A React dashboard displays sensor values,
derived fruit status, analytics, and alerts.

## What Has Been Implemented

- ESP32 firmware using a DHT11 temperature/humidity sensor.
- ESP32 firmware using an Adafruit CCS811 air-quality sensor for eCO2 and TVOC.
- Wi-Fi connection and periodic HTTP POST requests from the ESP32.
- Express backend listening on port `5000`.
- Firestore persistence and retrieval of sensor readings in the `sensor-data`
    collection.
- A React/Vite dashboard that polls the backend for readings every five seconds
    and calculates the displayed fruit status from available sensor values.
- Firebase Cloud Messaging token registration in `fcmTokens`.
- React/Vite dashboard with login, fruit cards, freshness ring, alerts,
    analytics, profile/settings views, data download, and responsive styling.
- The backend also contains banana-status and shelf-life helper functions;
    the current sensor-data route stores the submitted payload without invoking
    those helpers.

## System Flow

```text
DHT11 + CCS811
            |
            v
ESP32 --HTTP POST /api/sensor-data--> Node.js + Express
            |
            v
Firestore: sensor-data
            |
            v
React dashboard polls API and derives display status
```

## Project Structure

```text
backend/
    firebase/serviceAccountKey.json   Firebase Admin credentials (local only)
    src/server.js                     Express server
    src/config/                       Firebase and banana thresholds
    src/routes/                       Sensor and notification endpoints
    src/services/                     Status, shelf-life, and notification logic

esp32/
    platformio.ini                    PlatformIO board and library setup
    include/config.h                  Wi-Fi, backend URL, pins, and interval
    lib/sensors/                      Sensor helper files
    src/main.cpp                      ESP32 firmware entry point

Frontend/
    src/App.jsx                       Login/dashboard application entry point
    src/pages/                        Login and dashboard pages
    src/assests/components/            Dashboard UI components
    src/services/                     Firebase, API, and local-auth services
    src/utils/                        Status and sensor-data helpers
```

## Prerequisites

- Node.js 18 or newer and npm.
- PlatformIO Core or VS Code with the PlatformIO extension.
- An ESP32 development board.
- DHT11 sensor and CCS811 sensor.
- A Firebase project with Firestore enabled.
- A Firebase service-account JSON file for the backend.
- A 2.4 GHz Wi-Fi network available to the ESP32.

## Firebase Setup

1. Create or select a Firebase project.
2. Enable Cloud Firestore.
3. Create a Firebase web app and copy its configuration values.
4. Download a Firebase Admin SDK service-account key.
5. Save the service-account file as:

     ```text
     backend/firebase/serviceAccountKey.json
     ```

     Do not commit this file or expose it publicly. It grants administrative
     access to the Firebase project.

6. Create `Frontend/.env.local` with the web app values and backend URL:

     ```env
     VITE_API_BASE_URL=http://localhost:5000
     VITE_FIREBASE_API_KEY=your_api_key
     VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
     VITE_FIREBASE_PROJECT_ID=your_project_id
     VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
     VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
     VITE_FIREBASE_APP_ID=your_app_id
     VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
     VITE_FIREBASE_VAPID_KEY=your_web_push_vapid_key
     ```

     `VITE_API_BASE_URL` defaults to `http://localhost:5000`. Firebase web
     configuration and the VAPID key are needed for browser push-notification
     features; the dashboard login uses local browser storage.

## Run the Backend

Open a terminal at the repository root:

```powershell
cd backend
npm ci
node .\src\server.js
```

The API is available at `http://localhost:5000`.

Check that the server is running:

```powershell
Invoke-RestMethod http://localhost:5000/
```

Expected response:

```json
{
    "success": true,
    "message": "Fruit Quality Monitoring Backend is running"
}
```

The backend requires `backend/firebase/serviceAccountKey.json` at startup.

To submit a test reading (this requires a working Firebase configuration):

```powershell
Invoke-RestMethod -Method Post `
  -Uri http://localhost:5000/api/sensor-data `
  -ContentType 'application/json' `
  -Body '{"temperature":22,"humidity":60,"co2":400,"tvoc":10}'
```

## Run the Frontend

In a second terminal:

```powershell
cd Frontend
npm ci
npm run dev
```

Open the URL printed by Vite, normally `http://localhost:5173`.

For a production build:

```powershell
npm run build
npm run preview
```

## Configure and Upload the ESP32

Edit `esp32/include/config.h` before uploading. Set:

- `WIFI_SSID` to the Wi-Fi network name.
- `WIFI_PASSWORD` to the Wi-Fi password.
- `SERVER_URL` to the backend computer's LAN IP, for example
    `http://192.168.1.20:5000/api/sensor-data`.

Use the computer's local network IP, not `localhost`, because `localhost` on
the ESP32 refers to the ESP32 itself. The computer and ESP32 must be on the
same network, and the backend port must be reachable through the firewall.

Current hardware configuration:

| Component | Connection |
| --- | --- |
| DHT11 data | GPIO 4 |
| CCS811 SDA | GPIO 21 |
| CCS811 SCL | GPIO 22 |
| Serial monitor | 115200 baud |
| Sensor interval | 5000 ms |

If PlatformIO Core is not installed, install it with:

```powershell
python -m pip install --upgrade platformio
```

From the repository root:

```powershell
cd esp32
pio run -e esp32dev
pio run -e esp32dev -t upload
pio device monitor -e esp32dev
```

The firmware waits during startup, initializes both sensors, connects to
Wi-Fi, reads the sensors every five seconds, and posts JSON like this:

```json
{
    "temperature": 24.5,
    "humidity": 62.0,
    "co2": 650,
    "tvoc": 12,
    "fruit": "Unknown"
}
```

## API Endpoints

### `GET /`

Health check for the backend.

### `POST /api/sensor-data`

Accepts a JSON payload and stores it in Firestore's `sensor-data` collection
with a server timestamp. For example:

```json
{
    "temperature": 24.5,
    "humidity": 62,
    "co2": 650,
    "tvoc": 12
}
```

The current route does not validate or convert sensor values, calculate fruit
status, or send a notification as part of the POST request.

### `GET /api/sensor-data`

Returns stored readings from `sensor-data`, ordered by timestamp from newest
to oldest. The dashboard polls this endpoint every five seconds.

### `POST /api/notifications/register-token`

Registers a browser/device FCM token:

```json
{
    "token": "firebase-cloud-messaging-token"
}
```

## Freshness Logic

The backend contains status and shelf-life helpers, with thresholds in
`backend/src/config/fruitThresholds.js`. These helpers are not currently called
by the sensor-data route. The dashboard derives a display status from sensor
values in `Frontend/src/utils/status.js` when a reading has no explicit status.

- `fresh` contributes `0` points.
- `spoiling` contributes `1` point.
- `spoiled` contributes `2` points.
- Total score `0` means `fresh`.
- Total score `1` to `3` means `spoiling`.
- Total score `4` or more means `spoiled`.

The backend status helper's prediction rules return:

| Current status | Estimated days | Predicted status | Confidence |
| --- | ---: | --- | ---: |
| Fresh | 5 | Spoiling | 85% |
| Spoiling | 2 | Spoiled | 80% |
| Spoiled | 0 | Spoiled | 95% |

## Firestore Collections

### `sensor-data`

Stores the submitted reading fields and a server timestamp. The current API
route does not add calculated status or prediction fields.

### `fcmTokens`

Stores registered browser notification tokens and their creation time. The
token-registration endpoint is available, but the dashboard does not currently
register its FCM token with the backend automatically.

## Troubleshooting

- **Backend does not start:** verify that
    `backend/firebase/serviceAccountKey.json` exists and is valid.
- **ESP32 cannot reach the API:** replace `SERVER_URL` with the host
    computer's LAN IP, keep both devices on the same network, and allow TCP
    port `5000` through the firewall.
- **No dashboard readings:** check that the backend is running, Firestore is
    enabled, and `VITE_API_BASE_URL` points to the backend.
- **No push notifications:** use HTTPS or `localhost`, provide
    `VITE_FIREBASE_VAPID_KEY`, allow browser notifications, and confirm that the
    service worker at `/firebase-messaging-sw.js` is registered.
- **CCS811 is not detected:** check power, ground, SDA, SCL, and the sensor's
    WAK connection.
- **DHT11 readings fail:** check the data wire, power, ground, and the GPIO 4
    setting in `config.h`.

## Security Notes

- Never commit `backend/firebase/serviceAccountKey.json`.
- Do not share Wi-Fi passwords or Firebase private credentials.
- Never commit real Wi-Fi credentials from `esp32/include/config.h`.
- Configure restrictive Firestore security rules before deploying publicly.

## Development Commands Summary

```powershell
# Backend
cd backend
npm ci
node src/server.js

# Frontend
cd Frontend
npm ci
npm run dev

# ESP32
cd esp32
pio run -e esp32dev
pio run -e esp32dev -t upload
pio device monitor -e esp32dev
```
