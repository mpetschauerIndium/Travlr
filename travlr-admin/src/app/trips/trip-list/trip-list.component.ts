import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { TripCardComponent } from '../trip-card/trip-card.component';
import { Trip } from '../models/trip';
import { TripService } from '../services/trip.service';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-trip-list',
  standalone: true,
  imports: [CommonModule, TripCardComponent],
  templateUrl: './trip-list.html',
  styleUrls: ['./trip-list.css'],
})
export class TripListComponent implements OnInit {
  readonly title = 'Trips';
  readonly trips = signal<Trip[]>([]);
  readonly errorMessage = signal('');
  readonly hasLoaded = signal(false);
  readonly isLoading = signal(false);
  readonly inventoryCount = computed(() => this.trips().length);

  private readonly tripService = inject(TripService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  ngOnInit(): void {
    this.loadTrips();
  }

  loadTrips(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.tripService
      .getTrips()
      .pipe(
        finalize(() => {
          this.isLoading.set(false);
          this.hasLoaded.set(true);
        })
      )
      .subscribe({
        next: (trips) => {
          this.trips.set(trips);
        },
        error: (error: Error) => {
          this.trips.set([]);
          this.errorMessage.set(error.message);
        },
      });
  }

  get canEdit(): boolean {
    return this.authService.isLoggedIn();
  }

  editTrip(trip: Trip): void {
    if (!this.canEdit) {
      this.router.navigate(['/login']);
      return;
    }

    this.router.navigate(['/add'], { state: { trip } });
  }

  deleteTrip(code: string): void {
    if (!this.canEdit) {
      this.router.navigate(['/login']);
      return;
    }

    this.tripService.deleteTrip(code).subscribe({
      next: () => this.loadTrips(),
      error: (error: Error) => {
        this.errorMessage.set(error.message);
      },
    });
  }

  addTrip(): void {
    if (!this.canEdit) {
      this.router.navigate(['/login']);
      return;
    }

    this.router.navigate(['/add']);
  }

  trackByTripCode(_index: number, trip: Trip): string {
    return trip.code;
  }
}
