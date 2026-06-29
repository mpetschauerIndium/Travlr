import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth/auth.service';

interface NavLink {
  label: string;
  path: string;
  exact?: boolean;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly topNavLinks: NavLink[] = [
    { label: 'Home', path: '/', exact: true },
    { label: 'Trips', path: '/trips', exact: true },
    { label: 'Rooms', path: '/rooms' },
    { label: 'Meals', path: '/meals' },
    { label: 'News', path: '/news' },
    { label: 'About', path: '/about' },
    { label: 'Contact', path: '/contact' },
  ];

  get isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
