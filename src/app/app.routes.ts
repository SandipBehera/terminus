import { Routes } from '@angular/router';
import { Home } from './home/home';
import { Line } from './line/line';
import { Point } from './point/point';
import { ThankYou } from './thank-you/thank-you';
import { SeoData } from './seo';
import { LINE_SECTIONS, POINTE_SECTIONS, sectionRoutes } from './sections';

export const routes: Routes = [
  {
    path: '',
    component: Home,
    title: 'Terminus — The Line & The Pointe, Hyderabad',
    data: {
      description:
        'Terminus is a design and development studio creating exceptional residential spaces in Hyderabad: The Line high-rise apartments in Kokapet and The Pointe luxury villas in Gollur.',
      keywords:
        'Terminus, Terminus Hyderabad, The Line, The Pointe, Kokapet apartments, Gollur villas, residential projects Hyderabad',
      image: 'line/terminues_line_banner-1500.webp',
    } satisfies SeoData,
  },
  {
    path: 'the-line',
    component: Line,
    title: 'The Line — 2 & 3 BHK Apartments in Kokapet, Hyderabad | Terminus',
    data: {
      breadcrumb: 'The Line',
      description:
        'The Line is a premium residential project offering 2 and 3 BHK apartments with world-class amenities, designed for modern living.',
      keywords:
        'The Line, The Line apartments, The Line 2 BHK, The Line 3 BHK, The Line amenities, The Line floor plans, The Line location, The Line site plan, The Line price list, The Line brochure',
      image: 'line/terminues_line_banner-1500.webp',
    } satisfies SeoData,
    // /the-line/amenities, /the-line/contact-us, …
    children: sectionRoutes('The Line', LINE_SECTIONS),
  },
  {
    path: 'the-pointe',
    component: Point,
    title: 'The Pointe — Luxury Villas in Gollur, Hyderabad | Terminus',
    data: {
      breadcrumb: 'The Pointe',
      description:
        'The Pointe offers 192 luxury villas from 4,000 to 6,900 sq.ft across 37 acres in Gollur, Hyderabad, with a clubhouse and world-class amenities.',
      keywords:
        'The Pointe, The Pointe villas, The Pointe Gollur, The Pointe floor plans, The Pointe amenities, The Pointe master plan, The Pointe location, The Pointe specifications, The Pointe price list, The Pointe brochure',
      image: 'pointe/villa-hero.jpg',
    } satisfies SeoData,
    // /the-pointe/villas, /the-pointe/contact-us, …
    children: sectionRoutes('The Pointe', POINTE_SECTIONS),
  },
  {
    path: 'thank-you',
    component: ThankYou,
    title: 'Thank you — Terminus',
    data: { noindex: true } satisfies SeoData,
  },
  { path: '**', redirectTo: '' },
];
