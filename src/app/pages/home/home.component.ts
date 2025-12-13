import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
    selector: 'app-home',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './home.component.html',
    styleUrl: './home.component.css'
})
export class HomeComponent {
    authService = inject(AuthService);
    router = inject(Router);

    isLoggingIn = false;
    errorMessage = '';

    async login() {
        this.isLoggingIn = true;
        this.errorMessage = '';

        try {
            const user = await this.authService.loginWithGoogle();
            if (user) {
                console.log('Redirecting to events...');
                this.router.navigate(['/events']);
            }
        } catch (error: any) {
            console.error('Error al iniciar sesión:', error);
            this.errorMessage = error.message || 'Error al iniciar sesión. Por favor intenta de nuevo.';
        } finally {
            this.isLoggingIn = false;
        }
    }
}
