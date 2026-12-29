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

## Run the backend

From the repository root, open a terminal:

```powershell
cd backend
npm ci
node .\src\server.js
```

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
- `POST /api/notifications/register-token` — register an FCM token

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

The dashboard's API helper currently requests `GET /api/fruits`, which is not yet implemented by the backend. The dashboard can run, but that request will not return live backend data until the API integration is completed.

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

## Security

- Do not commit `.env` files, Firebase service-account JSON files, API keys, or Wi-Fi passwords.
- The checked-in ESP32 configuration contains placeholder Wi-Fi values; replace them only for local testing and do not commit real credentials.
- Rotate credentials if they have been exposed.

## License

This project is for educational and research use.
