import { DOCUMENT, inject } from '@angular/core';
import { Route, Routes, UrlSegment } from '@angular/router';
import { Home } from './home/home';
import { Line } from './line/line';
import { Point } from './point/point';
import { ThankYou } from './thank-you/thank-you';
import { SeoData } from './seo';
import { SECTIONS, sectionRoutes } from './sections';
import { OPEN_EXTERNAL, PROJECT_KEYS, PROJECT_NAMES, ProjectKey, siteOrigin } from './site';

const HOME: Route = {
  component: Home,
  title: 'Terminus — The Line & The Pointe, Hyderabad',
  data: {
    description:
      'Terminus is a design and development studio creating exceptional residential spaces in Hyderabad: The Line high-rise apartments in Kokapet and The Pointe luxury villas in Gollur.',
    keywords:
      'Terminus, Terminus Hyderabad, The Line, The Pointe, Kokapet apartments, Gollur villas, residential projects Hyderabad',
    image: 'line/terminues_line_banner-1500.webp',
  } satisfies SeoData,
};

/** Each project's page, served at the root of its own site; its sections are /amenities, /contact-us, … */
const PROJECT_PAGES: Record<ProjectKey, Route> = {
  'the-line': {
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
  },
  'the-pointe': {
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
  },
};

const THANK_YOU: Route = {
  path: 'thank-you',
  component: ThankYou,
  title: 'Thank you — Terminus',
  data: { noindex: true } satisfies SeoData,
};

/**
 * The old project addresses (/the-line, /the-pointe/villas, …) move to the project's own site,
 * keeping the rest of the address: /the-pointe/villas → terminus-thepointe.keyonprop.com/villas.
 */
function moveToProjectSite(project: ProjectKey): Route {
  return {
    matcher: (segments: UrlSegment[]) => (segments[0]?.path === project ? { consumed: segments } : null),
    children: [],
    canActivate: [
      (_route, state) => {
        const rest = state.url.slice(project.length + 1);
        inject(OPEN_EXTERNAL)(siteOrigin(project, inject(DOCUMENT).location) + (rest.startsWith('/') ? rest : '/' + rest));
        return false;
      },
    ],
  };
}

/** Routes for the main Terminus site (project undefined) or for one project's own site. */
export function routesFor(project: ProjectKey | undefined): Routes {
  const home: Route = project
    ? { path: '', ...PROJECT_PAGES[project], children: sectionRoutes(PROJECT_NAMES[project], SECTIONS[project]) }
    : { path: '', ...HOME };
  return [home, THANK_YOU, ...PROJECT_KEYS.map(moveToProjectSite), { path: '**', redirectTo: '' }];
}
