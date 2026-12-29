const path = require("path");

const { initializeApp, cert } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");

// Load Firebase service account
const serviceAccount = require(
    path.join(__dirname, "../../firebase/serviceAccountKey.json")
);

// Initialize Firebase Admin
initializeApp({
    credential: cert(serviceAccount)
});

// Get Firestore
const db = getFirestore();

module.exports = {
    db
};