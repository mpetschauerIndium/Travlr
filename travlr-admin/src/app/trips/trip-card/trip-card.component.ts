import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CurrencyPipe, DatePipe, NgIf } from '@angular/common';
import { Trip } from '../models/trip';
import { fallbackTripImage, resolveTripImageSource } from '../utils/trip-image.util';

@Component({
  selector: 'app-trip-card',
  standalone: true,
  imports: [DatePipe, CurrencyPipe, NgIf],
  templateUrl: './trip-card.html',
  styleUrl: './trip-card.css',
})
export class TripCardComponent {
  @Input({ required: true }) trip!: Trip;
  @Input() showActions = false;
  @Output() edit = new EventEmitter<Trip>();
  @Output() remove = new EventEmitter<string>();

  onEdit(): void {
    this.edit.emit(this.trip);
  }

  onDelete(): void {
    this.remove.emit(this.trip.code);
  }

  get imageSource(): string {
    return resolveTripImageSource(this.trip.image);
  }

  useFallbackImage(event: Event): void {
    const image = event.target as HTMLImageElement;

    if (!image.src.endsWith(fallbackTripImage)) {
      image.src = fallbackTripImage;
    }
  }
}
