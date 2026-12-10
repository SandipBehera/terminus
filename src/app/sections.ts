import { DOCUMENT, Injectable, inject } from '@angular/core';
import { ActivatedRouteSnapshot, Router, Routes, Scroll } from '@angular/router';
import { filter } from 'rxjs';
import { SeoData } from './seo';
import { ProjectKey } from './site';

/** A part of a project page that has its own URL: /<project>/<path> scrolls to the element with id <path>. */
export interface Section {
  path: string;
  label: string;
  description: string;
}

export const LINE_SECTIONS: Section[] = [
  {
    path: 'overview',
    label: 'Overview',
    description:
      'Why The Line: two 33-floor towers in Kokapet, at the centre of West Hyderabad’s growth, designed so every home catches light, air and the skyline.',
  },
  {
    path: 'residences',
    label: 'Residences',
    description: 'Explore 2 and 3 BHK residences at The Line, Kokapet, with sizes and floor plans for every home.',
  },
  {
    path: 'duplex',
    label: 'Duplex Homes',
    description:
      'The Line’s signature 3 BHK duplex homes: two levels, a double-height living room and an internal staircase, high above Hyderabad.',
  },
  {
    path: 'amenities',
    label: 'Amenities',
    description:
      'Amenities at The Line: a clubhouse, swimming pool, lounges, yoga and meditation spaces and landscaped decks for every age.',
  },
  {
    path: 'location',
    label: 'Location',
    description:
      'The Line is off Shankarpalli Road near Nandi Junction, Kokapet, where Hyderabad’s tech corridors, schools and the airport expressway meet.',
  },
  {
    path: 'developer',
    label: 'Developer',
    description:
      'The Line is developed by Terminus in partnership with NCC Urban and Optimity: design-led homes and workplaces across India.',
  },
  {
    path: 'contact-us',
    label: 'Contact Us',
    description:
      'Contact The Line for the brochure, pricing and floor plans, or to schedule a site visit to the experience centre.',
  },
];

export const POINTE_SECTIONS: Section[] = [
  {
    path: 'overview',
    label: 'Overview',
    description:
      'The Pointe: 192 luxury villas across 37 acres in Gollur, Hyderabad, built for a life of comfort and the highest standards.',
  },
  {
    path: 'villas',
    label: 'Villas',
    description:
      'Villas at The Pointe balance modern classic architecture and contemporary minimalism, with expansive interiors and exquisite finishes.',
  },
  {
    path: 'floor-plans',
    label: 'Floor Plans',
    description:
      'Floor plans for all twelve villa types at The Pointe: ground, first and second floors with every room’s dimensions.',
  },
  {
    path: 'amenities',
    label: 'Amenities',
    description:
      'The Foyer clubhouse, pool, banquet hall, lounges and active and passive green zones at The Pointe, Gollur.',
  },
  {
    path: 'master-plan',
    label: 'Master Plan',
    description:
      'The Pointe master plan: 192 villas around fifteen parks, with a central promenade running from the clubhouse through the community.',
  },
  {
    path: 'location',
    label: 'Location',
    description: 'The Pointe location in Gollur, Hyderabad, with key distances to the city’s landmarks.',
  },
  {
    path: 'specifications',
    label: 'Specifications',
    description: 'Specifications at The Pointe: how every villa is built and finished.',
  },
  {
    path: 'contact-us',
    label: 'Contact Us',
    description: 'Contact The Pointe for the brochure, pricing and floor plans, or to book a site visit.',
  },
];

export const SECTIONS: Record<ProjectKey, Section[]> = {
  'the-line': LINE_SECTIONS,
  'the-pointe': POINTE_SECTIONS,
};

/**
 * Child routes for a project page, one per section: each has its own title and description
 * (so search engines can list it as a sitelink) and shows the same page, scrolled to the section.
 * The children are componentless, so moving between them keeps the page component as it is.
 */
export function sectionRoutes(project: string, sections: Section[]): Routes {
  return sections.map((s) => ({
    path: s.path,
    title: `${s.label} — ${project} | Terminus`,
    data: { section: s.path, breadcrumb: s.label, description: s.description } satisfies SeoData,
    children: [],
  }));
}

/**
 * Click handler for a project page, which is the root of its own site: links into the page itself
 * ("amenities", "/") go through the router instead of reloading the app. Returns true when it handled the click.
 */
export function followPageLink(event: MouseEvent, sections: Section[], router: Router): boolean {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  const link = (event.target as HTMLElement).closest<HTMLAnchorElement>('a[href]');
  if (!link || link.target || link.origin !== location.origin) return false;
  if (link.pathname !== '/' && !sections.some((s) => link.pathname === '/' + s.path)) return false;
  event.preventDefault();
  void router.navigateByUrl(link.pathname + link.hash);
  return true;
}

/** Scrolls to the section named by the URL after each navigation, including on first load. */
@Injectable({ providedIn: 'root' })
export class SectionScroller {
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);

  init(): void {
    this.router.events
      .pipe(filter((e): e is Scroll => e instanceof Scroll))
      .subscribe((e) => {
        // back/forward restores the old position; a #hash is scrolled to by the router
        if (e.position || e.anchor) return;
        const id = this.currentSection();
        if (!id) return;
        // run after the router's own scroll-to-top for this event
        setTimeout(() => this.scrollTo(id));
        // on first load, images above the section can still move it: scroll again once they're in
        if (this.document.readyState !== 'complete') {
          this.document.defaultView?.addEventListener('load', () => this.scrollTo(id), { once: true });
        }
      });
  }

  private currentSection(): string | undefined {
    let route: ActivatedRouteSnapshot = this.router.routerState.snapshot.root;
    while (route.firstChild) route = route.firstChild;
    return (route.data as SeoData).section;
  }

  private scrollTo(id: string): void {
    this.document.getElementById(id)?.scrollIntoView();
  }
}
