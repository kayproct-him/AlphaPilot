import { initializeApp } from 'firebase/app';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';
import { getAuth, connectAuthEmulator } from 'firebase/auth';

// Your Firebase configuration
// You can find these values in Firebase Console -> Project Settings -> General -> Your apps
const firebaseConfig = {
    apiKey: "AIzaSyDDeLcM6-ZXtS59sTcFXgS-a2C7jAtJ6Nw",
    authDomain: "alphapilot-87574.firebaseapp.com",
    projectId: "alphapilot-87574",
    storageBucket: "alphapilot-87574.firebasestorage.app",
    messagingSenderId: "581483267504",
    appId: "1:581483267504:web:1543aa2997dde6c0e54275",
    measurementId: "G-DXNW3V9K3J"
  };
// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const db = getFirestore(app);
export const auth = getAuth(app);

// For development: uncomment these if you want to use emulators
// if (__DEV__) {
//   connectFirestoreEmulator(db, 'localhost', 8080);
//   connectAuthEmulator(auth, 'http://localhost:9099');
// }

export default app;