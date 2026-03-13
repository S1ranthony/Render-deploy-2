// src/services/firebase.js
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore, enableIndexedDbPersistence } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getDatabase } from 'firebase/database';
import { getFunctions } from 'firebase/functions';

const firebaseConfig = {
  apiKey: "AIzaSyBGTVcEwjfUQVBjEZ71opN0pRMVmxbfEek",
  authDomain: "platform-of-faith.firebaseapp.com",
  projectId: "platform-of-faith",
  storageBucket: "platform-of-faith.firebasestorage.app",
  messagingSenderId: "23149197398",
  appId: "1:23149197398:web:9a3479042917f623e2e3f7",
  measurementId: "G-HTLMNDKW18"
};

// Initialize Firebase once – always (but listeners will be conditional)
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const realtimeDb = getDatabase(app);
export const functions = getFunctions(app);
export const googleProvider = new GoogleAuthProvider();

// Enable persistence only once (multi-tab safe version recommended)
try {
  enableIndexedDbPersistence(db);
} catch (err) {
  if (err.code === 'failed-precondition') {
    console.warn('Persistence: multiple tabs open → using memory cache in this tab');
  } else if (err.code === 'unimplemented') {
    console.warn('Persistence not supported in this browser');
  }
}

// Export Firestore helpers you use frequently
export {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  addDoc,
  increment,
  arrayUnion,
  arrayRemove,
  Timestamp
} from 'firebase/firestore';

// Export auth helpers you use
export {
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged
} from 'firebase/auth';