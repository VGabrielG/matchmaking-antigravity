import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { provideAuth, getAuth } from '@angular/fire/auth';
import { provideStorage, getStorage } from '@angular/fire/storage';
import { provideFirestore, getFirestore } from '@angular/fire/firestore';

const firebaseConfig = {
  projectId: "matchmaking-antigravity",
  appId: "1:676147053610:web:16aeab69c22eefb554ef53",
  storageBucket: "matchmaking-antigravity.firebasestorage.app",
  apiKey: "AIzaSyDcgF_IpYg8wmLUqMpMZmZMY_0RBRvuTqY",
  authDomain: "matchmaking-antigravity.firebaseapp.com",
  messagingSenderId: "676147053610",
  measurementId: "G-VGPNMRVT2S"
};

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideFirebaseApp(() => initializeApp(firebaseConfig)),
    provideAuth(() => getAuth()),
    provideStorage(() => getStorage()),
    provideFirestore(() => getFirestore())
  ]
};
