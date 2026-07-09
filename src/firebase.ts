import { initializeApp } from 'firebase/app';
import { getDatabase, ref, onValue, set, get } from 'firebase/database';
import type { AppData } from './types';

// Firebase configuration - Replace with your own config from Firebase Console
// Go to: https://console.firebase.google.com/
// 1. Create a new project (or use existing)
// 2. Add a web app
// 3. Copy the config object here
// 4. Enable Realtime Database in the Firebase Console
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "YOUR_API_KEY",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "YOUR_PROJECT.firebaseapp.com",
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL || "https://YOUR_PROJECT.firebaseio.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "YOUR_PROJECT_ID",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "YOUR_PROJECT.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "YOUR_SENDER_ID",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

// Check if Firebase is properly configured
export const isFirebaseConfigured = (): boolean => {
  return firebaseConfig.apiKey !== "YOUR_API_KEY" &&
         firebaseConfig.databaseURL !== "https://YOUR_PROJECT.firebaseio.com";
};

export const dataRef = ref(database, 'familyData');

export const saveData = async (data: AppData): Promise<void> => {
  if (!isFirebaseConfigured()) {
    // Fall back to localStorage
    localStorage.setItem('familyAppData', JSON.stringify(data));
    return;
  }

  try {
    await set(dataRef, data);
  } catch (error) {
    console.error('Firebase save failed, using localStorage:', error);
    localStorage.setItem('familyAppData', JSON.stringify(data));
  }
};

export const loadData = async (): Promise<AppData | null> => {
  if (!isFirebaseConfigured()) {
    const stored = localStorage.getItem('familyAppData');
    return stored ? JSON.parse(stored) : null;
  }

  try {
    const snapshot = await get(dataRef);
    if (snapshot.exists()) {
      return snapshot.val() as AppData;
    }
    return null;
  } catch (error) {
    console.error('Firebase load failed, trying localStorage:', error);
    const stored = localStorage.getItem('familyAppData');
    return stored ? JSON.parse(stored) : null;
  }
};

export const subscribeToData = (callback: (data: AppData | null) => void): (() => void) => {
  if (!isFirebaseConfigured()) {
    // No real-time updates with localStorage, just load once
    const stored = localStorage.getItem('familyAppData');
    callback(stored ? JSON.parse(stored) : null);
    return () => {};
  }

  const unsubscribe = onValue(dataRef, (snapshot) => {
    if (snapshot.exists()) {
      callback(snapshot.val() as AppData);
    } else {
      callback(null);
    }
  }, (error) => {
    console.error('Firebase subscription error:', error);
    const stored = localStorage.getItem('familyAppData');
    callback(stored ? JSON.parse(stored) : null);
  });

  return unsubscribe;
};

export { database };
