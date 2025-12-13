import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProfileService, Profile } from '../../core/profile.service';
import { AuthService } from '../../core/auth.service';

@Component({
    selector: 'app-profile',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './profile.component.html',
    styleUrl: './profile.css'
})
export class ProfileComponent implements OnInit {
    private profileService = inject(ProfileService);
    private authService = inject(AuthService);

    isEditing = false;
    currentPhotoIndex = 0;
    showInterestPicker = false;
    isLoading = true;

    // Available interests to choose from
    availableInterests = [
        'Senderismo', 'Fotografía', 'Café', 'Tecnología', 'Viajes', 'Sushi',
        'Yoga', 'Lectura', 'Música', 'Cocina', 'Arte', 'Videojuegos',
        'Fitness', 'Películas', 'Baile', 'Vino', 'Running', 'Ciclismo',
        'Meditación', 'Moda', 'Comida', 'Deportes', 'Conciertos', 'Teatro'
    ];

    profile: Partial<Profile> = {
        name: 'Gabriel',
        age: 28,
        location: 'Santiago, Chile',
        job: 'Diseñador de Productos',
        education: 'Universidad Católica',
        about: 'Aventurero de corazón. Me encanta descubrir nuevas cafeterías y hacer senderismo los fines de semana. Busco alguien que aguante mis malos chistes.',
        interests: ['Senderismo', 'Fotografía', 'Café', 'Tecnología', 'Viajes', 'Sushi'],
        photos: [
            'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80'
        ],
        prompts: [
            { question: 'Algo con lo que estoy luchando ahora...', answer: 'Intentando enseñarle a mi perro a chocar los cinco. Es un trabajo en progreso.' },
            { question: 'Algo que va bien en mi vida...', answer: 'Finalmente dominé el arte del pan de masa madre.' },
            { question: 'Algo gracioso, sorprendente o raro sobre mí...', answer: 'Puedo recitar todo el guión de Shrek. No me pongas a prueba.' }
        ],
        verified: true
    };

    originalProfile: any;

    async ngOnInit() {
        await this.loadProfile();
    }

    // Load profile from Firestore
    async loadProfile() {
        try {
            const savedProfile = await this.profileService.getMyProfile();
            if (savedProfile) {
                this.profile = savedProfile;
            }
        } catch (error) {
            console.log('Not logged in or error loading profile:', error);
        } finally {
            this.isLoading = false;
        }
    }

    // Save profile to Firestore
    async saveProfile() {
        try {
            await this.profileService.saveProfile(this.profile);
        } catch (error) {
            console.error('Error saving profile:', error);
            alert('Please log in to save your profile changes');
        }
    }

    toggleEdit() {
        if (!this.isEditing) {
            this.originalProfile = JSON.parse(JSON.stringify(this.profile));
            this.isEditing = true;
        } else {
            this.isEditing = false;
        }
    }

    cancelEdit() {
        this.profile = JSON.parse(JSON.stringify(this.originalProfile));
        this.isEditing = false;
    }

    // Photo Gallery Logic
    nextPhoto() {
        if (!this.profile.photos) return;
        this.currentPhotoIndex = (this.currentPhotoIndex + 1) % this.profile.photos.length;
    }

    prevPhoto() {
        if (!this.profile.photos) return;
        this.currentPhotoIndex = (this.currentPhotoIndex - 1 + this.profile.photos.length) % this.profile.photos.length;
    }

    setPhoto(index: number) {
        this.currentPhotoIndex = index;
        this.saveProfile();
    }

    // File Upload
    triggerFileInput() {
        const fileInput = document.getElementById('fileInput') as HTMLInputElement;
        if (fileInput) fileInput.click();
    }

    onFileSelected(event: any) {
        const files = event.target.files;
        if (files) {
            if (!this.profile.photos) {
                this.profile.photos = [];
            }
            for (let i = 0; i < files.length; i++) {
                const reader = new FileReader();
                reader.onload = (e: any) => {
                    this.profile.photos!.push(e.target.result);
                    this.saveProfile();
                };
                reader.readAsDataURL(files[i]);
            }
        }
    }

    removePhoto(index: number) {
        if (!this.profile.photos) return;
        this.profile.photos.splice(index, 1);
        if (this.currentPhotoIndex >= this.profile.photos.length) {
            this.currentPhotoIndex = Math.max(0, this.profile.photos.length - 1);
        }
        this.saveProfile();
    }

    // Interest Management
    toggleInterestPicker() {
        this.showInterestPicker = !this.showInterestPicker;
    }

    selectInterest(interest: string) {
        if (!this.profile.interests) {
            this.profile.interests = [];
        }
        if (!this.profile.interests.includes(interest)) {
            this.profile.interests.push(interest);
            this.saveProfile();
        }
        this.showInterestPicker = false;
    }

    removeInterest(index: number) {
        if (this.profile.interests) {
            this.profile.interests.splice(index, 1);
            this.saveProfile();
        }
    }

    get unselectedInterests() {
        if (!this.profile.interests) return this.availableInterests;
        return this.availableInterests.filter(i => !this.profile.interests!.includes(i));
    }
}
