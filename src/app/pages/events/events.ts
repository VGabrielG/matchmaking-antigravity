import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Event {
    id: number;
    title: string;
    category: string;
    image: string;
    date: string;
    price: number;
    location: string;
    attendees: number;
}

@Component({
    selector: 'app-events',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './events.html',
    styleUrl: './events.css'
})
export class EventsComponent {
    filterType: 'all' | 'free' | 'paid' = 'all';

    events: Event[] = [
        {
            id: 1,
            title: 'Techno Rooftop Sunset',
            category: 'Party',
            image: 'https://images.unsplash.com/photo-1514525253440-b393452e8d26?w=500&q=80',
            date: 'Sat, 20:00',
            price: 15000,
            location: 'Hotel W, Las Condes',
            attendees: 42
        },
        {
            id: 2,
            title: 'Wine Tasting & Jazz',
            category: 'Culture',
            image: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=500&q=80',
            date: 'Fri, 19:30',
            price: 25000,
            location: 'Barrio Lastarria',
            attendees: 18
        },
        {
            id: 3,
            title: 'Pichanga Mixta',
            category: 'Sports',
            image: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=500&q=80',
            date: 'Sun, 11:00',
            price: 0,
            location: 'Cancha Mahuida',
            attendees: 9
        },
        {
            id: 4,
            title: 'Community Yoga',
            category: 'Wellness',
            image: 'https://images.unsplash.com/photo-1544367563-12123d8965cd?w=500&q=80',
            date: 'Sun, 09:00',
            price: 0,
            location: 'Parque Bicentenario',
            attendees: 25
        }
    ];

    get filteredEvents() {
        if (this.filterType === 'all') return this.events;
        if (this.filterType === 'free') return this.events.filter(e => e.price === 0);
        return this.events.filter(e => e.price > 0);
    }

    setFilter(type: 'all' | 'free' | 'paid') {
        this.filterType = type;
    }

    rsvp(event: Event) {
        if (event.price > 0) {
            alert(`Proceed to payment of $${event.price.toLocaleString()} CLP for ${event.title}?`);
        } else {
            alert(`You're on the list for ${event.title}!`);
        }
    }
}
