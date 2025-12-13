import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EventService, Event, Comment } from '../../core/event.service';
import { ProfileService, Profile } from '../../core/profile.service';
import { AuthService } from '../../core/auth.service';
import { Storage, ref, uploadBytes, getDownloadURL } from '@angular/fire/storage';

@Component({
    selector: 'app-events',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './events.component.html',
    styleUrl: './events.css'
})
export class EventsComponent implements OnInit {
    private eventService = inject(EventService);
    private profileService = inject(ProfileService);
    private storage = inject(Storage);
    authService = inject(AuthService);

    events: Event[] = [];
    isLoading = true;
    isUploadingImage = false;
    showCreateModal = false;
    showEditModal = false;
    selectedEvent: Event | null = null;
    editingEvent: Event | null = null;
    showParticipantsModal = false;
    participants: Profile[] = [];
    newComment = '';
    selectedImageFile: File | null = null;

    // New event form
    newEvent = {
        title: '',
        description: '',
        date: '',
        time: '',
        location: '',
        maxParticipants: 10,
        imageUrl: ''
    };

    async ngOnInit() {
        await this.loadEvents();
    }

    async loadEvents() {
        this.isLoading = true;
        try {
            // Add timeout to prevent infinite loading
            const timeoutPromise = new Promise<Event[]>((_, reject) =>
                setTimeout(() => reject(new Error('Timeout')), 10000)
            );

            const eventsPromise = this.eventService.getAllEvents();

            this.events = await Promise.race([eventsPromise, timeoutPromise]);
            console.log('Events loaded:', this.events.length);
        } catch (error) {
            console.error('Error loading events:', error);
            this.events = []; // Set empty array on error
        } finally {
            this.isLoading = false;
        }
    }

    openCreateModal() {
        if (!this.authService.user()) {
            alert('Please log in to create an event');
            return;
        }
        this.showCreateModal = true;
    }

    closeCreateModal() {
        this.showCreateModal = false;
        this.selectedImageFile = null;
        this.resetNewEventForm();
    }

    resetNewEventForm() {
        this.newEvent = {
            title: '',
            description: '',
            date: '',
            time: '',
            location: '',
            maxParticipants: 10,
            imageUrl: ''
        };
    }

    async createEvent() {
        try {
            let imageUrl = '';

            // Upload image if selected
            if (this.selectedImageFile) {
                this.isUploadingImage = true;
                imageUrl = await this.uploadEventImage(this.selectedImageFile);
                this.isUploadingImage = false;
            }

            const eventData = {
                ...this.newEvent,
                imageUrl: imageUrl
            };

            await this.eventService.createEvent(eventData);
            await this.loadEvents();
            this.closeCreateModal();
            alert('Event created successfully!');
        } catch (error: any) {
            this.isUploadingImage = false;
            alert(error.message || 'Error creating event');
        }
    }

    async uploadEventImage(file: File): Promise<string> {
        const timestamp = Date.now();
        const fileName = `${timestamp}_${file.name}`;
        const storageRef = ref(this.storage, `event-images/${fileName}`);

        await uploadBytes(storageRef, file);
        const downloadURL = await getDownloadURL(storageRef);
        return downloadURL;
    }

    onImageSelected(event: any) {
        const file = event.target.files[0];
        if (file && file.type.startsWith('image/')) {
            this.selectedImageFile = file;
        } else {
            alert('Please select a valid image file');
        }
    }

    removeSelectedImage() {
        this.selectedImageFile = null;
        const fileInput = document.getElementById('eventImageInput') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
    }

    async joinEvent(event: Event) {
        if (!this.authService.user()) {
            alert('Please log in to join events');
            return;
        }

        try {
            if (event.participants.length >= event.maxParticipants) {
                alert('This event is full!');
                return;
            }
            await this.eventService.joinEvent(event.id!);
            await this.loadEvents();
        } catch (error: any) {
            alert(error.message || 'Error joining event');
        }
    }

    async leaveEvent(event: Event) {
        try {
            await this.eventService.leaveEvent(event.id!);
            await this.loadEvents();
        } catch (error: any) {
            alert(error.message || 'Error leaving event');
        }
    }

    selectEvent(event: Event) {
        this.selectedEvent = event;
    }

    closeEventDetail() {
        this.selectedEvent = null;
        this.newComment = '';
    }

    async showParticipants(event: Event) {
        this.showParticipantsModal = true;
        this.participants = [];

        // Load all participant profiles
        for (const userId of event.participants) {
            try {
                const profile = await this.profileService.getProfileById(userId);
                if (profile) {
                    this.participants.push(profile);
                }
            } catch (error) {
                console.error('Error loading participant profile:', error);
            }
        }
    }

    closeParticipantsModal() {
        this.showParticipantsModal = false;
        this.participants = [];
    }

    async addComment() {
        if (!this.selectedEvent || !this.newComment.trim()) return;

        try {
            await this.eventService.addComment(this.selectedEvent.id!, this.newComment);
            // Reload the event to get updated comments
            this.selectedEvent = await this.eventService.getEventById(this.selectedEvent.id!);
            this.newComment = '';
        } catch (error: any) {
            alert(error.message || 'Error adding comment');
        }
    }

    isCreator(event: Event): boolean {
        return this.eventService.isCreator(event);
    }

    isParticipant(event: Event): boolean {
        return this.eventService.isParticipant(event);
    }

    canJoin(event: Event): boolean {
        return !this.isParticipant(event) && event.participants.length < event.maxParticipants;
    }

    formatDate(dateString: string): string {
        const date = new Date(dateString);
        return date.toLocaleDateString('es-CL', { weekday: 'short', month: 'short', day: 'numeric' });
    }

    formatCommentTime(timestamp: string): string {
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        const diffHours = Math.floor(diffMins / 60);
        if (diffHours < 24) return `${diffHours}h ago`;
        const diffDays = Math.floor(diffHours / 24);
        return `${diffDays}d ago`;
    }

    // Edit event methods
    openEditModal(event: Event) {
        if (!this.isCreator(event)) {
            alert('Only the event creator can edit this event');
            return;
        }
        this.editingEvent = { ...event };
        this.showEditModal = true;
        this.selectedEvent = null; // Close detail modal
    }

    closeEditModal() {
        this.showEditModal = false;
        this.editingEvent = null;
    }

    async saveEventEdit() {
        if (!this.editingEvent || !this.editingEvent.id) return;

        try {
            const { id, creatorId, creatorName, participants, comments, createdAt, ...updates } = this.editingEvent;
            await this.eventService.updateEvent(this.editingEvent.id, updates);
            await this.loadEvents();
            this.closeEditModal();
            alert('Event updated successfully!');
        } catch (error: any) {
            alert(error.message || 'Error updating event');
        }
    }

    async deleteEvent(event: Event) {
        if (!this.isCreator(event)) {
            alert('Only the event creator can delete this event');
            return;
        }

        if (!confirm(`Are you sure you want to delete "${event.title}"?`)) {
            return;
        }

        try {
            await this.eventService.deleteEvent(event.id!);
            await this.loadEvents();

            // Close detail modal if this event was selected
            if (this.selectedEvent?.id === event.id) {
                this.closeEventDetail();
            }

            alert('Event deleted successfully!');
        } catch (error: any) {
            alert(error.message || 'Error deleting event');
        }
    }
}
