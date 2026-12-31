
const path = require("path");
const fs = require("fs");

const {
    initializeApp,
    cert,
    getApps
} = require("firebase-admin/app");

const {
    getFirestore
} = require("firebase-admin/firestore");

// Service account path
const serviceAccountPath = path.join(
    __dirname,
    "../../firebase/serviceAccountKey.json"
);

// Check service account file
if (!fs.existsSync(serviceAccountPath)) {
    throw new Error(
        "Firebase service account file not found: " +
        serviceAccountPath
    );
}

// Load credentials
const serviceAccount = require(serviceAccountPath);

// Validate credentials
if (
    !serviceAccount.project_id ||
    !serviceAccount.client_email ||
    !serviceAccount.private_key
) {
    throw new Error(
        "Invalid Firebase service account credentials"
    );
}

// Initialize Firebase Admin only once
const app = getApps().length
    ? getApps()[0]
    : initializeApp({
        credential: cert(serviceAccount)
    });

// Connect Firestore
const db = getFirestore(app);

console.log("================================");
console.log("Firebase Admin initialized");
console.log("Project ID:", serviceAccount.project_id);
console.log("Service Account:", serviceAccount.client_email);
console.log("Firestore connected");
console.log("================================");

module.exports = {
    db
};
