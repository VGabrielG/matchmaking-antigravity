import { Injectable, inject } from '@angular/core';
import { Firestore, collection, doc, setDoc, getDoc } from '@angular/fire/firestore';
import { Auth } from '@angular/fire/auth';

export interface Profile {
    name?: string;
    age?: number;
    location?: string;
    job?: string;
    education?: string;
    about?: string;
    interests?: string[];
    photos?: string[];
    prompts?: { question: string; answer: string }[];
    verified?: boolean;
    userId?: string;
    updatedAt?: any;
}

@Injectable({
    providedIn: 'root'
})
export class ProfileService {
    private firestore = inject(Firestore);
    private auth = inject(Auth);

    // Save or update user profile
    async saveProfile(profile: Profile): Promise<void> {
        const user = this.auth.currentUser;
        if (!user) {
            throw new Error('User must be logged in to save profile');
        }

        const profileRef = doc(this.firestore, `profiles/${user.uid}`);
        const profileData = {
            ...profile,
            userId: user.uid,
            updatedAt: new Date().toISOString()
        };

        await setDoc(profileRef, profileData, { merge: true });
    }

    // Get current user's profile
    async getMyProfile(): Promise<Profile | null> {
        const user = this.auth.currentUser;
        if (!user) return null;

        const profileRef = doc(this.firestore, `profiles/${user.uid}`);
        const profileSnap = await getDoc(profileRef);

        if (profileSnap.exists()) {
            return profileSnap.data() as Profile;
        }
        return null;
    }

    // Get any user's profile by ID (for viewing other people's profiles)
    async getProfileById(userId: string): Promise<Profile | null> {
        const profileRef = doc(this.firestore, `profiles/${userId}`);
        const profileSnap = await getDoc(profileRef);

        if (profileSnap.exists()) {
            return profileSnap.data() as Profile;
        }
        return null;
    }
}
