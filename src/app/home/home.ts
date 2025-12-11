import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-home',
    standalone: true,
    imports: [RouterLink],
    templateUrl: './home.html',
    styleUrl: './home.css'
})
export class Home {
    lang = 'en'; // Default language

    translations: any = {
        en: {
            login: 'Log In',
            heroTitlePrefix: 'Find Your',
            heroTitleHighlight: 'Forever',
            heroDesc: 'Connect meaningfully with our AI-driven matchmaking algorithm. No endless swiping, just real connections.',
            cta: 'Start Matching'
        },
        es: {
            login: 'Iniciar Sesión',
            heroTitlePrefix: 'Encuentra tu',
            heroTitleHighlight: 'Para Siempre',
            heroDesc: 'Conecta significativamente con nuestro algoritmo de emparejamiento por IA. Sin deslizamientos infinitos, solo conexiones reales.',
            cta: 'Empezar a Unir'
        }
    };

    toggleLanguage() {
        this.lang = this.lang === 'en' ? 'es' : 'en';
    }

    get t() {
        return this.translations[this.lang];
    }
}

