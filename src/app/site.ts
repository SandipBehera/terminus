import { DOCUMENT, InjectionToken, inject } from '@angular/core';

/**
 * One build serves three sites, told apart by the address it was opened at:
 *   terminus-group.keyonprop.com   the Terminus home page
 *   terminus-theline.keyonprop.com     The Line   (/amenities, /contact-us, …)
 *   terminus-thepointe.keyonprop.com   The Pointe (/villas, /contact-us, …)
 * Locally, http://terminus-theline.localhost:4200 and http://terminus-thepointe.localhost:4200 open the project sites.
 */
export type ProjectKey = 'the-line' | 'the-pointe';

export const PROJECT_KEYS: readonly ProjectKey[] = ['the-line', 'the-pointe'];

export const PROJECT_NAMES: Record<ProjectKey, string> = {
  'the-line': 'The Line',
  'the-pointe': 'The Pointe',
};

export const SITE_NAME = 'Terminus';

/** The subdomain each project's site is served at. */
const SUBDOMAINS: Record<ProjectKey, string> = {
  'the-line': 'terminus-theline',
  'the-pointe': 'terminus-thepointe',
};

/** Production address of each site. */
const ORIGINS = {
  main: 'https://terminus-group.keyonprop.com',
  'the-line': `https://${SUBDOMAINS['the-line']}.keyonprop.com`,
  'the-pointe': `https://${SUBDOMAINS['the-pointe']}.keyonprop.com`,
} as const;

/**
 * The project a host serves ("terminus-theline.keyonprop.com", "terminus-theline.localhost" → 'the-line').
 * Every other host, Amplify preview URLs included, is the main Terminus site (undefined).
 */
export function projectForHost(hostname: string): ProjectKey | undefined {
  return PROJECT_KEYS.find((p) => hostname.startsWith(SUBDOMAINS[p] + '.'));
}

/** Production address of a site (undefined: the main site), for canonical URLs and structured data. */
export function canonicalOrigin(project: ProjectKey | undefined): string {
  return ORIGINS[project ?? 'main'];
}

/**
 * Address to link to a site from the current page: its production address, except during local
 * development, where links stay on localhost so they keep working.
 */
export function siteOrigin(project: ProjectKey | undefined, here: Pick<Location, 'hostname' | 'protocol' | 'port'>): string {
  if (here.hostname === 'localhost' || here.hostname.endsWith('.localhost')) {
    return `${here.protocol}//${project ? SUBDOMAINS[project] + '.' : ''}localhost${here.port ? ':' + here.port : ''}`;
  }
  return canonicalOrigin(project);
}

/** The project this site serves, from the address it was opened at; undefined on the main site. */
export const CURRENT_PROJECT = new InjectionToken<ProjectKey | undefined>('CURRENT_PROJECT', {
  providedIn: 'root',
  factory: () => projectForHost(inject(DOCUMENT).location.hostname),
});

/** Leaves the app for another address, without a history entry. Replaced in tests. */
export const OPEN_EXTERNAL = new InjectionToken<(url: string) => void>('OPEN_EXTERNAL', {
  providedIn: 'root',
  factory: () => {
    const location = inject(DOCUMENT).location;
    return (url) => location.replace(url);
  },
});

/** Link to a site from the current page; see siteOrigin. */
export function linkToSite(project: ProjectKey | undefined): string {
  return siteOrigin(project, inject(DOCUMENT).location) + '/';
}
