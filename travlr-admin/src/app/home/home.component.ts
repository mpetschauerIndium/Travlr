import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

interface HomeSummaryCard {
  title: string;
  description: string;
  route: string;
  image: string;
  imageAlt: string;
  accent: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {
  readonly summaryCards: HomeSummaryCard[] = [
    {
      title: 'Trips',
      description: 'Maintain package inventory, dates, prices, resorts, and trip descriptions.',
      route: '/trips',
      image: 'assets/images/reef1.jpg',
      imageAlt: 'Scuba diver exploring a colorful reef destination',
      accent: '#0f766e',
    },
    {
      title: 'Rooms',
      description: 'Review room categories and lodging details shown to travelers.',
      route: '/rooms',
      image: 'assets/images/first-class.jpg',
      imageAlt: 'Premium resort room with garden view',
      accent: '#2563eb',
    },
    {
      title: 'Meals',
      description: 'Curate dining highlights, meal programs, and resort food options.',
      route: '/meals',
      image: 'assets/images/buffet.jpg',
      imageAlt: 'Resort buffet with fruit and sandwiches',
      accent: '#d97706',
    },
    {
      title: 'News',
      description: 'Keep seasonal travel stories and guest activity updates organized.',
      route: '/news',
      image: 'assets/images/kayak.jpg',
      imageAlt: 'Kayaks lined up on a beach for a resort activity',
      accent: '#dc2626',
    },
    {
      title: 'Amenities',
      description: 'Highlight pools, spa services, dining spaces, activities, and guest support.',
      route: '/about',
      image: 'assets/images/resort-amenities.jpg',
      imageAlt: 'Coastal resort amenities with pool, spa cabana, and dining patio',
      accent: '#0891b2',
    },
  ];
}
