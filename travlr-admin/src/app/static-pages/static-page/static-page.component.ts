import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { getPageContent } from '../static-page.content';

@Component({
  selector: 'app-static-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './static-page.html',
  styleUrl: './static-page.css',
})
export class StaticPageComponent {
  private readonly route = inject(ActivatedRoute);

  readonly content = computed(() => {
    const section = this.route.snapshot.data['section'] as string;
    return getPageContent(section);
  });
}
