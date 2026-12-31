import { initializeApp, getApps } from "firebase/app";
import {
  getFirestore,
  collection,
  getDocs,
  onSnapshot
} from "firebase/firestore";

import {
  getMessaging,
  getToken,
  onMessage
} from "firebase/messaging";

import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  signInWithPopup,
  GoogleAuthProvider
} from "firebase/auth";


// =====================================================
// FIREBASE CONFIG
// =====================================================

const firebaseConfig = {

  apiKey:
    import.meta.env.VITE_FIREBASE_API_KEY,

  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ||
    window.location.hostname,

  projectId:
    import.meta.env.VITE_FIREBASE_PROJECT_ID,

  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,

  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,

  appId:
    import.meta.env.VITE_FIREBASE_APP_ID,

  measurementId:
    import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
};


// =====================================================
// CHECK FIREBASE CONFIG
// =====================================================

export const hasFirebaseConfig = () => {

  return Boolean(
    firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    firebaseConfig.appId
  );

};


// =====================================================
// INITIALIZE FIREBASE
// =====================================================

const app = hasFirebaseConfig()
  ? (
      getApps().length
        ? getApps()[0]
        : initializeApp(firebaseConfig)
    )
  : null;


// =====================================================
// FIRESTORE
// =====================================================

const db = app
  ? getFirestore(app)
  : null;


// =====================================================
// AUTHENTICATION
// =====================================================

export const auth = app
  ? getAuth(app)
  : null;


// =====================================================
// FIREBASE MESSAGING
// =====================================================

const messaging = () => {

  if (!hasFirebaseConfig() || !app) {

    throw new Error(
      "Firebase is not configured. Set VITE_FIREBASE_* environment variables."
    );

  }

  return getMessaging(app);

};


// =====================================================
// REQUEST NOTIFICATION PERMISSION
// =====================================================

export const requestFirebaseNotificationPermission =
  async () => {

    if (!hasFirebaseConfig() || !app) {

      throw new Error(
        "Firebase is not configured."
      );

    }


    if (
      !("Notification" in window) ||
      !("serviceWorker" in navigator)
    ) {

      throw new Error(
        "This browser does not support push notifications or service workers."
      );

    }


    const isSecureContext =
      window.isSecureContext ||
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";


    if (!isSecureContext) {

      throw new Error(
        "Notifications require HTTPS or localhost."
      );

    }


    if (Notification.permission === "denied") {

      throw new Error(
        "Notifications are blocked."
      );

    }


    const permission =
      Notification.permission === "granted"
        ? "granted"
        : await Notification.requestPermission();


    if (permission !== "granted") {

      throw new Error(
        "Notification permission was not granted."
      );

    }


    const registration =
      await navigator.serviceWorker.register(
        "/firebase-messaging-sw.js"
      );


    await navigator.serviceWorker.ready;


    const token = await getToken(
      messaging(),
      {

        vapidKey:
          import.meta.env.VITE_FIREBASE_VAPID_KEY,

        serviceWorkerRegistration:
          registration

      }
    );


    if (!token) {

      throw new Error(
        "Failed to obtain FCM token."
      );

    }


    console.log(
      "FCM Token:",
      token
    );


    return token;

  };


// =====================================================
// FOREGROUND FCM MESSAGE
// =====================================================

export const onForegroundMessage =
  (callback) => {

    if (!hasFirebaseConfig() || !app) {

      throw new Error(
        "Firebase is not configured."
      );

    }


    return onMessage(
      messaging(),
      callback
    );

  };


// =====================================================
// AUTH STATE
// =====================================================

export const listenToAuthState =
  (callback) => {

    if (!auth) {

      return () => {};

    }


    return onAuthStateChanged(
      auth,
      callback
    );

  };


// =====================================================
// LOGIN
// =====================================================

export const signInWithEmail =
  async (email, password) => {

    if (!auth) {

      throw new Error(
        "Firebase is not configured."
      );

    }


    return signInWithEmailAndPassword(
      auth,
      email,
      password
    );

  };


// =====================================================
// SIGN UP
// =====================================================

export const signUpWithEmail =
  async (email, password) => {

    if (!auth) {

      throw new Error(
        "Firebase is not configured."
      );

    }


    return createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

  };


// =====================================================
// GOOGLE LOGIN
// =====================================================

export const signInWithGoogle =
  async () => {

    if (!auth) {

      throw new Error(
        "Firebase is not configured."
      );

    }


    const provider =
      new GoogleAuthProvider();


    return signInWithPopup(
      auth,
      provider
    );

  };


// =====================================================
// LOGOUT
// =====================================================

export const logOut =
  async () => {

    if (!auth) {

      throw new Error(
        "Firebase is not configured."
      );

    }


    return signOut(auth);

  };


// =====================================================
// AUTH ERROR
// =====================================================

export const getAuthErrorMessage =
  (error) => {

    if (!error) {

      return "Authentication failed.";

    }


    if (
      error.code ===
      "auth/configuration-not-found"
    ) {

      return "Firebase Authentication is not configured correctly.";

    }


    if (
      error.code ===
      "auth/invalid-credential"
    ) {

      return "The email or password is incorrect.";

    }


    if (
      error.code ===
      "auth/popup-closed-by-user"
    ) {

      return "Google sign-in was canceled.";

    }


    if (
      error.code ===
      "auth/unauthorized-domain"
    ) {

      return "This domain is not authorized in Firebase Authentication.";

    }


    return (
      error.message ||
      "Authentication failed."
    );

  };


// =====================================================
// GET ALL SENSOR DATA
// =====================================================

export const fetchFruitData =
  async () => {

    if (!hasFirebaseConfig() || !db) {

      throw new Error(
        "Firebase is not configured."
      );

    }


    const fruitsCollection =
      collection(
        db,
        "sensorData"
      );


    const snapshot =
      await getDocs(
        fruitsCollection
      );


    const data =
      snapshot.docs.map(
        (doc) => ({

          id: doc.id,

          ...doc.data()

        })
      );


    console.log(
      "Firestore sensorData:",
      data
    );


    return data;

  };


// =====================================================
// REAL-TIME SENSOR DATA
// =====================================================

export const subscribeToFruitData =
  (onData, onError) => {

    if (!hasFirebaseConfig() || !db) {

      const error =
        new Error(
          "Firebase is not configured."
        );


      onError?.(error);


      return () => {};

    }


    const fruitsCollection =
      collection(
        db,
        "sensorData"
      );


    console.log(
      "Listening to Firestore sensorData..."
    );


    return onSnapshot(

      fruitsCollection,

      (snapshot) => {

        const data =
          snapshot.docs.map(
            (doc) => ({

              id: doc.id,

              ...doc.data()

            })
          );


        console.log(
          "REAL-TIME FIRESTORE DATA:",
          data
        );


        onData(data);

      },

      (error) => {

        console.error(
          "Firestore listener error:",
          error
        );


        onError?.(error);

      }

    );

  };