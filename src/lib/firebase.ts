import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const authDomain = typeof window !== 'undefined'
  && window.location.hostname !== 'localhost'
  && window.location.hostname !== '127.0.0.1'
  ? window.location.hostname
  : 'doblecero-d9188.firebaseapp.com';

const firebaseConfig = {
  apiKey: "AIzaSyAmSpD8UHbCNISQn78dqL41zdSCRMBu4Qc",
  authDomain,
  projectId: "doblecero-d9188",
  storageBucket: "doblecero-d9188.firebasestorage.app",
  messagingSenderId: "1020636101488",
  appId: "1:1020636101488:web:35a639cac0fb197605edb5",
  measurementId: "G-V9W7ZQZXPC"
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);