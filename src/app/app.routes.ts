import { Routes } from '@angular/router';
import { Home } from './home/home';

import { EventsComponent } from './pages/events/events';
import { ProfileComponent } from './pages/profile/profile';

export const routes: Routes = [
    { path: '', component: Home },

    { path: 'events', component: EventsComponent },
    { path: 'profile', component: ProfileComponent },
    { path: '**', redirectTo: '' }
];
