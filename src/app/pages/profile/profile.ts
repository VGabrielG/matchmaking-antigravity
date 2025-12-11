import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-profile',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './profile.html',
    styleUrl: './profile.css'
})
export class ProfileComponent {
    isEditing = false;

    user = {
        name: 'Gabriel',
        age: 28,
        avatar: 'https://i.pravatar.cc/150?u=gabriel',
        isVerified: true,
        voicePrompt: 'The best picada in Santiago is...',
        description: 'Lover of hiking and good coffee. Always down for a sunset adventure.'
    };

    // Backup for cancel
    originalUser: any;

    isPlaying = false;

    toggleLanguage() {
        // Placeholder
    }

    toggleEdit() {
        if (!this.isEditing) {
            // Start editing - clone backup
            this.originalUser = { ...this.user };
            this.isEditing = true;
        } else {
            // Save (mock)
            this.isEditing = false;
            // In real app, call API here
        }
    }

    cancelEdit() {
        this.user = { ...this.originalUser };
        this.isEditing = false;
    }

    toggleAudio() {
        this.isPlaying = !this.isPlaying;
        if (this.isPlaying) {
            setTimeout(() => this.isPlaying = false, 3000);
        }
    }

    verifyIdentity() {
        alert("Starting secure RUT verification via 3rd party provider...");
    }
}
