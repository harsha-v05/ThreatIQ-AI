import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAvnEDjT6McckPyOWmVRkbTrNgkSD808Z0",
  authDomain: "threatiq-ai-548d2.firebaseapp.com",
  projectId: "threatiq-ai-548d2",
  storageBucket: "threatiq-ai-548d2.firebasestorage.app",
  messagingSenderId: "1043441902487",
  appId: "1:1043441902487:web:d7ad5946790241a06fdad2",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;