import { Injectable, inject } from '@angular/core';
import {
    Firestore,
    collection,
    doc,
    setDoc,
    getDoc,
    getDocs,
    updateDoc,
    arrayUnion,
    arrayRemove,
    query,
    orderBy,
    Timestamp,
    addDoc
} from '@angular/fire/firestore';
import { Auth } from '@angular/fire/auth';

export interface Event {
    id?: string;
    title: string;
    description: string;
    date: string;
    time: string;
    location: string;
    maxParticipants: number;
    creatorId: string;
    creatorName: string;
    participants: string[]; // Array of user IDs
    comments: Comment[];
    createdAt: any;
    imageUrl?: string;
}

export interface Comment {
    userId: string;
    userName: string;
    text: string;
    timestamp: any;
}

@Injectable({
    providedIn: 'root'
})
export class EventService {
    private firestore = inject(Firestore);
    private auth = inject(Auth);

    // Create a new event
    async createEvent(event: Omit<Event, 'id' | 'creatorId' | 'creatorName' | 'participants' | 'comments' | 'createdAt'>): Promise<string> {
        const user = this.auth.currentUser;
        if (!user) {
            throw new Error('User must be logged in to create an event');
        }

        const eventsCollection = collection(this.firestore, 'events');
        const newEvent = {
            ...event,
            creatorId: user.uid,
            creatorName: user.displayName || user.email || 'Anonymous',
            participants: [], // Start with 0 participants - creator must join manually
            comments: [],
            createdAt: new Date().toISOString()
        };

        const docRef = await addDoc(eventsCollection, newEvent);
        return docRef.id;
    }

    // Get all events
    async getAllEvents(): Promise<Event[]> {
        try {
            const eventsCollection = collection(this.firestore, 'events');
            const querySnapshot = await getDocs(eventsCollection);

            const events: Event[] = [];
            querySnapshot.forEach((doc) => {
                const eventData = doc.data() as Event;
                // Filter out deleted events
                if (!(eventData as any).deleted) {
                    events.push({ id: doc.id, ...eventData });
                }
            });

            // Sort by date (most recent first)
            return events.sort((a, b) => {
                const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
                const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
                return dateB - dateA;
            });
        } catch (error) {
            console.error('Error loading events:', error);
            return [];
        }
    }

    // Get a single event by ID
    async getEventById(eventId: string): Promise<Event | null> {
        const eventRef = doc(this.firestore, `events/${eventId}`);
        const eventSnap = await getDoc(eventRef);

        if (eventSnap.exists()) {
            return { id: eventSnap.id, ...eventSnap.data() } as Event;
        }
        return null;
    }

    // Join an event (add current user to participants)
    async joinEvent(eventId: string): Promise<void> {
        const user = this.auth.currentUser;
        if (!user) {
            throw new Error('User must be logged in to join an event');
        }

        const eventRef = doc(this.firestore, `events/${eventId}`);
        await updateDoc(eventRef, {
            participants: arrayUnion(user.uid)
        });
    }

    // Leave an event (remove current user from participants)
    async leaveEvent(eventId: string): Promise<void> {
        const user = this.auth.currentUser;
        if (!user) {
            throw new Error('User must be logged in');
        }

        const eventRef = doc(this.firestore, `events/${eventId}`);
        await updateDoc(eventRef, {
            participants: arrayRemove(user.uid)
        });
    }

    // Add a comment to an event
    async addComment(eventId: string, text: string): Promise<void> {
        const user = this.auth.currentUser;
        if (!user) {
            throw new Error('User must be logged in to comment');
        }

        const eventRef = doc(this.firestore, `events/${eventId}`);
        const newComment: Comment = {
            userId: user.uid,
            userName: user.displayName || user.email || 'Anonymous',
            text: text,
            timestamp: new Date().toISOString()
        };

        await updateDoc(eventRef, {
            comments: arrayUnion(newComment)
        });
    }

    // Update an event (only creator can do this)
    async updateEvent(eventId: string, updates: Partial<Event>): Promise<void> {
        const user = this.auth.currentUser;
        if (!user) {
            throw new Error('User must be logged in');
        }

        const event = await this.getEventById(eventId);
        if (!event || event.creatorId !== user.uid) {
            throw new Error('Only the event creator can update this event');
        }

        const eventRef = doc(this.firestore, `events/${eventId}`);
        await updateDoc(eventRef, updates);
    }

    // Delete an event (only creator can do this)
    async deleteEvent(eventId: string): Promise<void> {
        const user = this.auth.currentUser;
        if (!user) {
            throw new Error('User must be logged in');
        }

        const event = await this.getEventById(eventId);
        if (!event || event.creatorId !== user.uid) {
            throw new Error('Only the event creator can delete this event');
        }

        const eventRef = doc(this.firestore, `events/${eventId}`);
        await updateDoc(eventRef, { deleted: true }); // Soft delete
    }

    // Check if current user is the creator of an event
    isCreator(event: Event): boolean {
        const user = this.auth.currentUser;
        return user ? event.creatorId === user.uid : false;
    }

    // Check if current user is a participant
    isParticipant(event: Event): boolean {
        const user = this.auth.currentUser;
        return user ? event.participants.includes(user.uid) : false;
    }
}
