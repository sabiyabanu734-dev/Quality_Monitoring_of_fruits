# Quality Monitoring of Fruits

A fruit-quality monitoring project with a React dashboard, an Express API backed by Firebase/Firestore, and ESP32 firmware for DHT11 and CCS811 sensors.

## Project structure

```text
fruit_monitoring_system/  React dashboard used in the run steps below
backend/                  Express API and Firebase Admin integration
esp32/                    PlatformIO firmware for ESP32
Frontend/                 Separate Vite/Firebase scaffold
```

`Frontend/` is a separate scaffold; the runnable dashboard is in `fruit_monitoring_system/`.

## System flow

```text
DHT11 + CCS811
      |
      v
ESP32 -- POST /api/sensor-data --> Express API
                                      |
                                      v
                         Validate readings and calculate
                         banana status and prediction
                                      |
                                      v
                         Firestore: sensorData

React dashboard -- polls GET /api/sensor-data --> Express API

Status changes can also trigger FCM notifications for registered tokens.
```

## Requirements

- Node.js 18 or newer and npm
- A Firebase project and a Firebase Admin service-account JSON file
- An ESP32 development board, PlatformIO Core (or the VS Code PlatformIO extension), and the sensor libraries listed in `esp32/platformio.ini`

## Configure Firebase

Create or select a Firebase project with Firestore enabled. Create a service-account key in Firebase Console and save it locally as:

```text
backend/firebase/serviceAccountKey.json
```

The backend requires this file at startup. It is ignored by Git; do not commit or share it.

Create a Firebase web app and enable Cloud Messaging. For browser push
notifications, create
`fruit_monitoring_system/.env.local` from `.env.example` and fill in the Firebase
web app values and VAPID key. The Firebase config in
`fruit_monitoring_system/public/firebase-messaging-sw.js` must use the same
project values. In PowerShell, create the local environment file with:

```powershell
cd fruit_monitoring_system
Copy-Item .env.example .env.local
```

## Run the backend

From the repository root, open a terminal:

```powershell
cd backend
npm install
node .\src\server.js
```

The checked-in backend lockfile does not contain the dependency tree, so use
`npm install` rather than `npm ci` for the backend.

The API listens on port `5000`. In another terminal, check that it is running:

```powershell
Invoke-RestMethod http://localhost:5000/
```

To send a test sensor reading (requires a working Firebase configuration):

```powershell
Invoke-RestMethod -Method Post `
  -Uri http://localhost:5000/api/sensor-data `
  -ContentType 'application/json' `
  -Body '{"temperature":22,"humidity":60,"co2":400,"tvoc":10}'
```

Available backend routes:

- `GET /` — backend health check
- `POST /api/sensor-data` — submit temperature, humidity, CO2, and TVOC readings
- `GET /api/sensor-data` — retrieve saved readings, newest first
- `POST /api/notifications/register-token` — register an FCM token

`POST /api/sensor-data` requires all four sensor fields and converts them to
numbers. It returns `400` if a field is missing or is not numeric. Valid
readings are classified, saved to the `sensorData` Firestore collection with
their status and prediction, and may trigger an FCM notification when the
current or predicted status changes. The first reading also triggers a
notification if its status is `spoiling` or `spoiled`.

## Run the dashboard

Open a second terminal from the repository root:

```powershell
cd fruit_monitoring_system
npm ci
npm run dev
```

Open the local URL printed by Vite. For a production build and local preview:

```powershell
npm run build
npm run preview
```

The dashboard polls `GET /api/sensor-data` every five seconds and displays
readings saved by the backend. Its login is a local demo stored in browser
storage; it is not production authentication. Enable browser notifications in
the dashboard to register its FCM token with the backend.

## Build, upload, and monitor the ESP32

Install PlatformIO Core if it is not already installed:

```powershell
python -m pip install --upgrade platformio
```

Before flashing, set `WIFI_SSID` and `WIFI_PASSWORD` in `esp32/include/config.h` for your local Wi-Fi. Set `SERVER_URL` to the computer's LAN IPv4 address and keep the path `/api/sensor-data`, for example `http://<computer-lan-ip>:5000/api/sensor-data`. Find the address with `ipconfig`; the ESP32 cannot reach a server using `localhost`. Keep real Wi-Fi credentials out of commits.

From the repository root:

```powershell
cd esp32
pio run -e esp32dev
pio run -e esp32dev -t upload
pio device monitor -e esp32dev
```

The serial monitor runs at `115200` baud. PlatformIO installs the dependencies from `platformio.ini` during the first build. Close the monitor before uploading again.

The firmware sends JSON in this shape:

```json
{
  "temperature": 22.0,
  "humidity": 60.0,
  "co2": 400,
  "tvoc": 10,
  "fruit": "Unknown"
}
```

The backend uses the four numeric sensor fields; it assigns the stored fruit
name as `banana`.

## Banana status and prediction

The backend classifies temperature, humidity, CO2, and TVOC using
`backend/src/config/fruitThresholds.js`. Each `fresh` parameter adds 0 points,
each `spoiling` parameter adds 1 point, and each `spoiled` parameter adds 2
points. A total of 0 is `fresh`, 1–3 is `spoiling`, and 4 or more is `spoiled`.
Individual parameter statuses are also saved with each reading.

The status helper returns these fixed predictions:

| Current status | Estimated days | Predicted status | Confidence |
| --- | ---: | --- | ---: |
| Fresh | 5 | Spoiling | 85% |
| Spoiling | 2 | Spoiled | 80% |
| Spoiled | 0 | Spoiled | 95% |

`backend/src/services/shelfLife.js` contains a separate sensor-based shelf-life
helper; the current sensor route uses the fixed predictions above.

## Firestore collections

- `sensorData` stores sensor readings, the fruit name, current and predicted
  status, estimated days, confidence, per-parameter statuses, notification
  state, and timestamp.
- `fcmTokens` stores registered FCM tokens and their creation time.

The frontend is the `fruit_monitoring_system/` app. `Frontend/` remains a
separate scaffold.

## Hardware connections

| Component | Connection |
| --- | --- |
| DHT11 data | GPIO 4 |
| CCS811 SDA | GPIO 21 |
| CCS811 SCL | GPIO 22 |
| Serial monitor | 115200 baud |
| Sensor interval | 5000 ms |

Use the computer's LAN IP in `SERVER_URL`, not `localhost`; the ESP32 and
backend computer must be on the same network, and TCP port `5000` must be
reachable through the firewall.

## Security

- Do not commit `.env` files, Firebase service-account JSON files, API keys, or Wi-Fi passwords.
- The checked-in ESP32 configuration contains placeholder Wi-Fi values; set local values before flashing and do not commit real credentials.
- Rotate credentials if they have been exposed.

## License

This project is for educational and research use.
