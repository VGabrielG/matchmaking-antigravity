import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
    selector: 'app-nav-bar',
    standalone: true,
    imports: [CommonModule, RouterLink, RouterLinkActive],
    templateUrl: './nav-bar.html',
    styleUrl: './nav-bar.css'
})
export class NavBarComponent {
    navItems = [

        { path: '/events', label: 'Events', icon: '' },
        { path: '/profile', label: 'Profile', icon: '' }
    ];
}
