import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ProjectKey, linkToSite } from '../site';

interface ProjectInfo {
  name: string;
  link: string;
  image: string;
  position: string;
}

const PROJECTS: Record<ProjectKey, Omit<ProjectInfo, 'link'>> = {
  'the-line': { name: 'The Line', image: 'line/terminues_line_banner-1500.webp', position: '72% center' },
  'the-pointe': { name: 'The Pointe', image: 'pointe/villa-hero.jpg', position: '60% center' },
};

const PHONE = '+91 90305 15871';

@Component({
  selector: 'app-thank-you',
  templateUrl: './thank-you.html',
  styleUrl: './thank-you.css',
})
export class ThankYou {
  /** Unknown or missing ?project= falls back to a generic thank-you with a link home. */
  protected readonly project: ProjectInfo | undefined = this.findProject(
    inject(ActivatedRoute).snapshot.queryParamMap.get('project'),
  );
  /** The Terminus home page, on the main site. */
  protected readonly home = linkToSite(undefined);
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

  private findProject(key: string | null): ProjectInfo | undefined {
    if (!key || !Object.hasOwn(PROJECTS, key)) return undefined;
    return { ...PROJECTS[key as ProjectKey], link: linkToSite(key as ProjectKey) };
  }
}
