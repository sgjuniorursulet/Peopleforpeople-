// src/firebase.ts
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
    apiKey: "AIzaSyCixbpPB4bIntzQY3Yr4eVpBmQbHeNvQik",
    authDomain: "people-for-people-c62b6.firebaseapp.com",
    projectId: "people-for-people-c62b6",
    storageBucket: "people-for-people-c62b6.appspot.com",
    messagingSenderId: "893892236888",
    appId: "1:893892236888:web:72c3adf59917d948541c2d",
    measurementId: "G-C1EX4B8W2Q"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
export const storage = getStorage(app);
