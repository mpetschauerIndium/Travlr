import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TripCardComponent } from './trip-card.component';
import { Trip } from '../models/trip';

const trip: Trip = {
  name: 'Gale Reef',
  code: 'GALE-REEF',
  length: 7,
  start: '2026-06-15',
  resort: 'Emerald Bay',
  perPerson: 899,
  image: '/images/reef1.jpg',
  description: 'Beautiful reef with amazing views.',
};

describe('TripCardComponent', () => {
  let component: TripCardComponent;
  let fixture: ComponentFixture<TripCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TripCardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TripCardComponent);
    component = fixture.componentInstance;
    component.trip = trip;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should normalize legacy trip image paths', () => {
    expect(component.imageSource).toBe('assets/images/reef1.jpg');
  });
});
