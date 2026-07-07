import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getAuth } from 'firebase/auth'

const firebaseConfig = {
  apiKey: "AIzaSyDkyWlHsLHEScBoQIC81BefixyQhb3DELQ",
  authDomain: "voleizao-web-app.firebaseapp.com",
  projectId: "voleizao-web-app",
  storageBucket: "voleizao-web-app.firebasestorage.app",
  messagingSenderId: "867857867549",
  appId: "1:867857867549:web:44407de03712e6aeaef7f4"
}

const app = initializeApp(firebaseConfig)
export const db = getFirestore(app)
export const auth = getAuth(app)
