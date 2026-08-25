# Quality Monitoring of Fruits

A web dashboard for monitoring fruit quality using environmental sensor data. The frontend displays freshness status, sensor readings, alerts, and trend information.

## Project Structure

```text
fruit_monitoring_system/
	src/
		components and pages/
		data/
		services/
		utils/
	public/
	package.json
```

## Requirements

- Node.js 18 or newer
- npm

## Run the Frontend

```bash
cd fruit_monitoring_system
npm install
npm run dev
```

Create a local `.env` file when Firebase authentication or messaging is enabled. Keep real values local and never commit this file:

```env
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
VITE_FIREBASE_VAPID_KEY=your-vapid-key
```

## Build for Production

```bash
cd fruit_monitoring_system
npm run build
```

The generated `dist/` directory is a local build artifact and is excluded from Git.

## Security

- Do not commit `.env` files, Firebase service-account JSON files, API keys, or Wi-Fi passwords.
- Store ESP32 Wi-Fi settings in a local ignored configuration file.
- Rotate any credential that has previously been exposed.

## License

This project is for educational and research use.