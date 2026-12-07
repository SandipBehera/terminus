import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

interface ProjectInfo {
  name: string;
  link: string;
  image: string;
  position: string;
}

const PROJECTS: Record<string, ProjectInfo> = {
  'the-line': { name: 'The Line', link: '/the-line', image: 'line/terminues_line_banner-1500.webp', position: '72% center' },
  'the-pointe': { name: 'The Pointe', link: '/the-pointe', image: 'pointe/villa-hero.jpg', position: '60% center' },
};

const PHONE = '+91 90305 15871';

@Component({
  selector: 'app-thank-you',
  imports: [RouterLink],
  templateUrl: './thank-you.html',
  styleUrl: './thank-you.css',
})
export class ThankYou {
  /** Unknown or missing ?project= falls back to a generic thank-you with a link home. */
  protected readonly project: ProjectInfo | undefined =
    PROJECTS[inject(ActivatedRoute).snapshot.queryParamMap.get('project') ?? ''];
  /**
   * Set by the enquiry form via navigation state. The router still holds it while this page is created;
   * history.state covers a browser reload. Absent on a direct visit.
   */
  protected readonly firstName: string =
    (inject(Router).currentNavigation()?.extras.state?.['name'] as string | undefined) ??
    (history.state?.name as string | undefined) ??
    '';
  protected readonly phone = PHONE;
  protected readonly phoneHref = 'tel:' + PHONE.replace(/\s/g, '');
}
