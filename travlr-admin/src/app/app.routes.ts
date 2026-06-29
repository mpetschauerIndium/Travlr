import { Routes } from '@angular/router';
import { LoginComponent } from './core/auth/login/login.component';
import { authGuard } from './core/auth/auth.guard';
import { HomeComponent } from './home/home.component';
import { StaticPageComponent } from './static-pages/static-page/static-page.component';
import { TripFormComponent } from './trips/trip-form/trip-form.component';
import { TripListComponent } from './trips/trip-list/trip-list.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'trips', component: TripListComponent },
  { path: 'login', component: LoginComponent },
  { path: 'add', component: TripFormComponent, canActivate: [authGuard] },
  { path: 'rooms', component: StaticPageComponent, data: { section: 'rooms' } },
  { path: 'meals', component: StaticPageComponent, data: { section: 'meals' } },
  { path: 'news', component: StaticPageComponent, data: { section: 'news' } },
  { path: 'about', component: StaticPageComponent, data: { section: 'about' } },
  { path: 'contact', component: StaticPageComponent, data: { section: 'contact' } },
  { path: '**', redirectTo: '' },
];
