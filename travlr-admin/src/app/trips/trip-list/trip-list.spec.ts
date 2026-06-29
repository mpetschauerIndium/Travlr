import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideRouter } from '@angular/router';
import { Subject, throwError } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { Trip } from '../models/trip';
import { TripService } from '../services/trip.service';
import { TripListComponent } from './trip-list.component';

const trip: Trip = {
  _id: 'trip-id',
  name: 'Gale Reef',
  code: 'GALE-REEF',
  length: 7,
  start: '2026-06-15T00:00:00.000Z',
  resort: 'Emerald Bay',
  perPerson: 899,
  image: 'assets/images/reef1.jpg',
  description: 'Beautiful reef with amazing views.',
};

describe('TripListComponent', () => {
  let component: TripListComponent;
  let fixture: ComponentFixture<TripListComponent>;
  let tripsSubject: Subject<Trip[]>;

  beforeEach(async () => {
    tripsSubject = new Subject<Trip[]>();

    await TestBed.configureTestingModule({
      imports: [TripListComponent],
      providers: [
        provideRouter([]),
        {
          provide: TripService,
          useValue: {
            getTrips: () => tripsSubject.asObservable(),
            deleteTrip: () => throwError(() => new Error('delete failed')),
          },
        },
        {
          provide: AuthService,
          useValue: {
            isLoggedIn: () => true,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TripListComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should clear loading and render trips after the API returns', () => {
    fixture.detectChanges();

    expect(component.isLoading()).toBe(true);

    tripsSubject.next([trip]);
    tripsSubject.complete();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(component.isLoading()).toBe(false);
    expect(component.hasLoaded()).toBe(true);
    expect(component.inventoryCount()).toBe(1);
    expect(compiled.textContent).toContain('1 package in inventory');
    expect(compiled.textContent).toContain('Gale Reef');
  });

  it('should clear loading and show an error after the API fails', () => {
    fixture.detectChanges();

    tripsSubject.error(new Error('Unable to load trips. Server returned 500.'));
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(component.isLoading()).toBe(false);
    expect(component.hasLoaded()).toBe(true);
    expect(component.inventoryCount()).toBe(0);
    expect(compiled.textContent).toContain('Unable to load trips. Server returned 500.');
  });
});
