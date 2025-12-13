import { Injectable, inject } from '@angular/core';
import { Auth, GoogleAuthProvider, signInWithPopup, signOut, authState, User } from '@angular/fire/auth';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private auth = inject(Auth);

    // Observable of the current user
    user$: Observable<User | null> = authState(this.auth);

    constructor() { }

    async loginWithGoogle() {
        const provider = new GoogleAuthProvider();
        provider.setCustomParameters({
            prompt: 'select_account'
        });

        try {
            const result = await signInWithPopup(this.auth, provider);
            console.log('Login successful:', result.user.email);
            return result.user;
        } catch (error: any) {
            console.error('Login failed:', error);

            // Handle specific errors
            if (error.code === 'auth/popup-closed-by-user') {
                throw new Error('Popup cerrado. Por favor intenta de nuevo.');
            } else if (error.code === 'auth/cancelled-popup-request') {
                throw new Error('Solicitud cancelada.');
            } else if (error.code === 'auth/popup-blocked') {
                throw new Error('Popup bloqueado por el navegador. Por favor permite popups para este sitio.');
            }

            throw error;
        }
    }

    async logout() {
        try {
            await signOut(this.auth);
            console.log('Logout successful');
        } catch (error) {
            console.error('Logout failed', error);
            throw error;
        }
    }

    // Get current user synchronously
    user(): User | null {
        return this.auth.currentUser;
    }
}
