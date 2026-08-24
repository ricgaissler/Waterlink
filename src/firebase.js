import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getDatabase } from 'firebase/database'

// ✏️ Substitua pelos dados do seu projeto no Firebase Console
// firebase.google.com → seu projeto → Configurações → Seus apps → SDK
const firebaseConfig = {
  apiKey: "AIzaSyD6gNWJQiXPluFD5UMbBPo33uDR7Q1Pf_k",
  authDomain: "waterlink-5ffe1.firebaseapp.com",
  databaseURL: "https://waterlink-5ffe1-default-rtdb.firebaseio.com",
  projectId: "waterlink-5ffe1",
  storageBucket: "waterlink-5ffe1.firebasestorage.app",
  messagingSenderId: "912192122501",
  appId: "1:912192122501:web:d5507532829b38fc3e03ec",
  measurementId: "G-9W41MNXSKK"
};

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getDatabase(app)