// Firebase configuration and initialization
import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

// Tu configuración real de Firebase
const firebaseConfig = {
  apiKey: "AIzaSyCNFAyTxQ3nZakXDOI_uDoLafSxCJc-Qlw",
  authDomain: "ecoaventura-dagua.firebaseapp.com",
  projectId: "ecoaventura-dagua",
  storageBucket: "ecoaventura-dagua.firebasestorage.app",
  messagingSenderId: "275665608867",
  appId: "1:275665608867:web:6e21e7de3cf4651b6cdf16"
}

// Initialize Firebase
const app = initializeApp(firebaseConfig)

// Initialize Firebase services
export const auth = getAuth(app)
export const db = getFirestore(app)
export const storage = getStorage(app)
export const googleProvider = new GoogleAuthProvider()

// Export the app instance
export default app