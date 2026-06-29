import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { createEmptyTrip, Trip } from '../models/trip';
import { TripService } from '../services/trip.service';

interface TripNavigationState {
  trip?: Trip;
}

@Component({
  selector: 'app-trip-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './trip-form.html',
  styleUrl: './trip-form.css',
})
export class TripFormComponent implements OnInit {
  private readonly tripService = inject(TripService);
  private readonly router = inject(Router);

  originalCode = '';
  isEditing = false;
  readonly errorMessage = signal('');
  readonly isSaving = signal(false);

  trip: Trip = createEmptyTrip();

  ngOnInit(): void {
    const navState = history.state as TripNavigationState;
    const navTrip = navState.trip;

    if (navTrip?.code) {
      this.trip = { ...navTrip };
      this.originalCode = navTrip.code;
      this.isEditing = true;
    }
  }

  saveTrip(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      this.errorMessage.set('Complete all required trip fields before saving.');
      return;
    }

    this.errorMessage.set('');
    this.isSaving.set(true);

    const saveRequest = this.isEditing
      ? this.tripService.updateTrip(this.originalCode, this.trip)
      : this.tripService.addTrip(this.trip);

    saveRequest.subscribe({
      next: (trip) => {
        this.isSaving.set(false);
        this.router.navigate(['/trips'], { state: { savedTripCode: trip.code } });
      },
      error: (error: Error) => {
        this.isSaving.set(false);
        this.errorMessage.set(error.message);
      },
    });
  }
}
