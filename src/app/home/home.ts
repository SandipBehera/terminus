import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { VisitorTracking } from '../visitor-tracking';
import { linkToSite } from '../site';

interface Project {
  /** The project's own site. */
  link: string;
  name: string;
  kind: string;
  location: string;
  tagline: string;
  facts: string[];
  image: string;
  position: string;
}

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home {
  protected readonly projects: Project[] = [
    {
      link: linkToSite('the-line'),
      name: 'The Line',
      kind: 'High-rise residences',
      location: 'Kokapet · Narsingi, Hyderabad',
      tagline: 'Live where the city is headed next.',
      facts: ['2 & 3 BHK', '33 floors', '1,181 residences'],
      image: 'line/terminues_line_banner-1500.webp',
      position: '72% center',
    },
    {
      link: linkToSite('the-pointe'),
      name: 'The Pointe',
      kind: 'Luxury villas',
      location: 'Gollur, Hyderabad',
      tagline: 'Journey to perfection.',
      facts: ['192 villas', '4,000 – 6,900 sq.ft', '37 acres'],
      image: 'pointe/villa-hero.jpg',
      position: '60% center',
    },
  ];
  constructor(private VisitorTrackerService:VisitorTracking) {}
  
    ngOnInit(): void {
      this.VisitorTrackerService.logVisitor('https://terminus-group.keyonprop.com/').subscribe({
        next: (res) => console.log('Visitor logged', res),
        error: (err) => console.error('Error logging visitor:', err)
      });;
    }
}
