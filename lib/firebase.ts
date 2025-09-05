import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyDdeuUfroprhXuecXokabaIG4U6wIWD75Y',
  authDomain: 'apo-ia-1dead.firebaseapp.com',
  projectId: 'apo-ia-1dead',
  storageBucket: 'apo-ia-1dead.firebasestorage.app',
  messagingSenderId: '545140073025',
  appId: '1:545140073025:web:2195673ca414a5a75d1cc0',
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

export { db, auth };