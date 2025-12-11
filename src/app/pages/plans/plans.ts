import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Plan {
    id: number;
    user: string;
    avatar: string;
    activity: string;
    location: string;
    time: string;
    spots: number;
    joined: number;
}

@Component({
    selector: 'app-plans',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './plans.html',
    styleUrl: './plans.css'
})
export class PlansComponent {
    plans: Plan[] = [
        {
            id: 1,
            user: 'Camila',
            avatar: 'https://i.pravatar.cc/150?u=camila',
            activity: 'Trekking in Cajón del Maipo',
            location: 'El Morado',
            time: 'Saturday, 8:00 AM',
            spots: 5,
            joined: 2
        },
        {
            id: 2,
            user: 'Felipe',
            avatar: 'https://i.pravatar.cc/150?u=felipe',
            activity: 'Lollapalooza Crew',
            location: 'Parque Cerrillos',
            time: 'March 15',
            spots: 10,
            joined: 6
        },
        {
            id: 3,
            user: 'Valentina',
            avatar: 'https://i.pravatar.cc/150?u=valentina',
            activity: 'Ramen & Anime Talk',
            location: 'Kintaro Ramen, Providencia',
            time: 'Friday, 7:00 PM',
            spots: 3,
            joined: 0
        }
    ];

    joinPlan(plan: Plan) {
        alert(`You requested to join ${plan.user}'s plan: ${plan.activity}`);
    }
}
