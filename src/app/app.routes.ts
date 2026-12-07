import { Routes } from '@angular/router';
import { Home } from './home/home';
import { Line } from './line/line';
import { Point } from './point/point';
import { ThankYou } from './thank-you/thank-you';

export const routes: Routes = [
  { path: '', component: Home, title: 'Terminus — Projects' },
  {
    path: 'the-line',
    component: Line,
    title: 'The Line',
    data: {
      title: 'The Line',
      description:
        'The Line is a premium residential project offering 2 and 3 BHK apartments with world-class amenities, designed for modern living.',
      icon: 'line_logo.ico',
      keywords:
        'The Line, The Line apartments, The Line 2 BHK, The Line 3 BHK, The Line amenities, The Line floor plans, The Line location, The Line site plan, The Line price list, The Line brochure',
    },
  },
  {
    path: 'the-pointe',
    component: Point,
    title: 'The Pointe',
    data: {
      title: 'The Pointe',
      description:
        'The Pointe is a premium residential project offering 2 and 3 BHK apartments with world-class amenities, designed for modern living.',
      icon: 'line_logo.ico',
      keywords:
        'The Pointe, The Pointe apartments, The Pointe 2 BHK, The Pointe 3 BHK, The Pointe amenities, The Pointe floor plans, The Pointe location, The Pointe site plan, The Pointe price list, The Pointe brochure',
    },
  },
  { path: 'thank-you', component: ThankYou, title: 'Thank you — Terminus' },
  { path: '**', redirectTo: '' },
];
