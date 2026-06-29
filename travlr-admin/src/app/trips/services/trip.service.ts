import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, map, throwError, timeout } from 'rxjs';
import { API_BASE_URL } from '../../core/config/api.config';
import { Trip, TripPayload } from '../models/trip';

interface ApiErrorResponse {
  message?: string;
  details?: string[];
}

const requestTimeoutMs = 10000;
const fallbackTripImage = 'assets/images/reef1.jpg';

const normalizeNumber = (value: unknown, fallback: number): number => {
  const normalized = Number(value);
  return Number.isFinite(normalized) ? normalized : fallback;
};

const normalizeTrip = (trip: Partial<Trip>): Trip => ({
  _id: trip._id,
  name: trip.name?.trim() || 'Untitled Trip',
  code: trip.code?.trim() || trip._id || '',
  length: normalizeNumber(trip.length, 1),
  start: trip.start || '',
  resort: trip.resort?.trim() || 'Unassigned Resort',
  perPerson: normalizeNumber(trip.perPerson, 0),
  image: trip.image?.trim() || fallbackTripImage,
  description: trip.description?.trim() || '',
});

@Injectable({
  providedIn: 'root',
})
export class TripService {
  private readonly http = inject(HttpClient);

  getTrips(): Observable<Trip[]> {
    return this.http.get<Trip[]>(`${API_BASE_URL}/trips`).pipe(
      timeout(requestTimeoutMs),
      map((trips) => trips.map(normalizeTrip)),
      catchError(this.handleError('Unable to load trips'))
    );
  }

  addTrip(trip: TripPayload): Observable<Trip> {
    return this.http.post<Trip>(`${API_BASE_URL}/trips`, trip).pipe(
      timeout(requestTimeoutMs),
      map(normalizeTrip),
      catchError(this.handleError('Unable to add trip'))
    );
  }

  updateTrip(originalCode: string, trip: TripPayload): Observable<Trip> {
    return this.http.put<Trip>(`${API_BASE_URL}/trips/${originalCode}`, trip).pipe(
      timeout(requestTimeoutMs),
      map(normalizeTrip),
      catchError(this.handleError(`Unable to update trip ${originalCode}`))
    );
  }

  deleteTrip(code: string): Observable<void> {
    return this.http.delete<void>(`${API_BASE_URL}/trips/${code}`).pipe(
      timeout(requestTimeoutMs),
      catchError(this.handleError(`Unable to delete trip ${code}`))
    );
  }

  private handleError(action: string) {
    return (error: HttpErrorResponse) => {
      const body = error.error as ApiErrorResponse | string | undefined;
      const apiMessage = typeof body === 'object' && body?.message ? body.message : '';
      const details = typeof body === 'object' && Array.isArray(body?.details) ? body.details : [];
      const detailText = details.length > 0 ? ` ${details.join(' ')}` : '';
      const statusText = error.status ? ` Server returned ${error.status}.` : ' Check that the API server is running.';
      const message = apiMessage ? `${action}: ${apiMessage}.${detailText}` : `${action}.${statusText}`;

      console.error(`[TripService] ${action}`, error);
      return throwError(() => new Error(message.trim()));
    };
  }
}
