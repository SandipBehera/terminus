import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { DOCUMENT } from '@angular/core';
import { routesFor } from './app.routes';
import { Line } from './line/line';
import { Point } from './point/point';
import { Home } from './home/home';
import { Seo } from './seo';
import { SECTIONS } from './sections';
import { CURRENT_PROJECT, OPEN_EXTERNAL, PROJECT_KEYS, ProjectKey, siteOrigin } from './site';

/** Sets up the app as served at one site: the main site (undefined) or a project's own site. */
function serveSite(project: ProjectKey | undefined) {
  const openExternal = vi.fn<(url: string) => void>();
  TestBed.configureTestingModule({
    providers: [
      provideRouter(routesFor(project)),
      { provide: CURRENT_PROJECT, useValue: project },
      { provide: OPEN_EXTERNAL, useValue: openExternal },
    ],
  });
  TestBed.inject(Seo).init();
  return openExternal;
}

const head = () => TestBed.inject(DOCUMENT).head;
const meta = (name: string) => head().querySelector<HTMLMetaElement>(`meta[name="${name}"]`)?.content;
const canonical = () => head().querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;
const jsonLd = (id: string) => JSON.parse(head().querySelector(`#${id}`)?.textContent ?? 'null');

describe('a project on its own site', () => {
  it('every section path has an element with that id on its page', async () => {
    for (const project of PROJECT_KEYS) {
      TestBed.resetTestingModule();
      serveSite(project);
      const harness = await RouterTestingHarness.create();
      for (const s of SECTIONS[project]) {
        await harness.navigateByUrl(`/${s.path}`);
        expect(harness.routeNativeElement?.querySelector(`#${s.path}`), `${project}/${s.path}`).toBeTruthy();
      }
    }
  });

  it('a section URL shows the page with its own title, description and canonical URL', async () => {
    serveSite('the-pointe');
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/villas', Point);

    expect(TestBed.inject(Title).getTitle()).toBe('Villas — The Pointe | Terminus');
    expect(meta('description')).toContain('Villas at The Pointe');
    expect(meta('keywords')).toContain('The Pointe villas');
    expect(canonical()).toBe('https://terminus-thepointe.keyonprop.com/villas');
    expect(jsonLd('seo-breadcrumb').itemListElement.map((c: { item: string }) => c.item)).toEqual([
      'https://terminus-thepointe.keyonprop.com/',
      'https://terminus-thepointe.keyonprop.com/villas',
    ]);

    // moving to another section keeps the same page (no re-render, form input kept)
    expect(await harness.navigateByUrl('/contact-us', Point)).toBe(page);
    expect(TestBed.inject(Title).getTitle()).toBe('Contact Us — The Pointe | Terminus');
  });

  it('the site root is the project page, and unknown sections go to it', async () => {
    serveSite('the-line');
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/', Line);
    expect(canonical()).toBe('https://terminus-theline.keyonprop.com/');
    expect(head().querySelector('#seo-breadcrumb')).toBeNull();
    expect(jsonLd('seo-site')['@graph'][0].url).toBe('https://terminus-theline.keyonprop.com/');
    await harness.navigateByUrl('/nope', Line);
    await harness.navigateByUrl('/thank-you?project=the-line');
    expect(meta('robots')).toBe('noindex, nofollow');
  });

  it('old /<project>/… addresses go to the same place on the project site', async () => {
    const openExternal = serveSite('the-line');
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/the-line/amenities');
    expect(openExternal).toHaveBeenLastCalledWith(siteOrigin('the-line', location) + '/amenities');
    await harness.navigateByUrl('/the-pointe');
    expect(openExternal).toHaveBeenLastCalledWith(siteOrigin('the-pointe', location) + '/');
  });
});

describe('the main site', () => {
  it('shows the Terminus home page with its own canonical URL', async () => {
    serveSite(undefined);
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/', Home);
    expect(canonical()).toBe('https://terminus-group.keyonprop.com/');
    expect(jsonLd('seo-site')['@graph'][1].itemListElement.map((l: { url: string }) => l.url)).toEqual([
      'https://terminus-theline.keyonprop.com/',
      'https://terminus-thepointe.keyonprop.com/',
    ]);
  });

  it('sends /the-line/… and /the-pointe/… to the project sites, keeping the section and query', async () => {
    const openExternal = serveSite(undefined);
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/the-pointe/villas?utm_source=ad');
    expect(openExternal).toHaveBeenLastCalledWith(siteOrigin('the-pointe', location) + '/villas?utm_source=ad');
    await harness.navigateByUrl('/the-line');
    expect(openExternal).toHaveBeenLastCalledWith(siteOrigin('the-line', location) + '/');
  });
});
