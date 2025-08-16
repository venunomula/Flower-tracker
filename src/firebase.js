
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyB8Dgf-Xk3by0kugeJmS2eV__IXLIVU1co",
  authDomain: "flower-tracker-4ff92.firebaseapp.com",
  projectId: "flower-tracker-4ff92",
  storageBucket: "flower-tracker-4ff92.firebasestorage.app",
  messagingSenderId: "976157556968",
  appId: "1:976157556968:web:cc3c9608e89184bc03895d",
  measurementId: "G-XFJ2ERXFPZ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth=getAuth(app)
export const db=getFirestore(app)