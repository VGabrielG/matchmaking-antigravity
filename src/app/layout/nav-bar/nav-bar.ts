import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
    selector: 'app-nav-bar',
    standalone: true,
    imports: [CommonModule, RouterLink, RouterLinkActive],
    templateUrl: './nav-bar.html',
    styleUrl: './nav-bar.css'
})
export class NavBarComponent {
    authService = inject(AuthService);
    user$ = this.authService.user$;

    navItems = [
        { path: '/events', label: 'Events', icon: '' },
        { path: '/profile', label: 'Profile', icon: '' }
    ];

    errorMessage: string = '';

    async login() {
        this.errorMessage = '';
        try {
            await this.authService.loginWithGoogle();
        } catch (error: any) {
            if (error.code !== 'auth/popup-closed-by-user') {
                this.errorMessage = error.message;
            }
        }
    }

    async logout() {
        await this.authService.logout();
        this.errorMessage = '';
    }
}
