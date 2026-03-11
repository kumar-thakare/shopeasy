// Firebase Configuration
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/9.22.0/firebase-auth.js";
import { getDatabase, ref, set, get, update, push } from "https://www.gstatic.com/firebasejs/9.22.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyBCUUTi5njEzwPxTCS_YHWEdVJAbdRKLHE",
  authDomain: "shopeasy-shopping.firebaseapp.com",
  databaseURL: "https://shopeasy-shopping-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "shopeasy-shopping",
  storageBucket: "shopeasy-shopping.firebasestorage.app",
  messagingSenderId: "662175603416",
  appId: "1:662175603416:web:c5e8ad148094c18c8c55ad",
  measurementId: "G-233GFCC0J9"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const database = getDatabase(app);

// Export for use in other files
window.firebaseAuth = auth;
window.firebaseDatabase = database;
window.firebaseAuthFunctions = {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  ref,
  set,
  get,
  update,
  push
};
