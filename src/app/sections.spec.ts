import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { DOCUMENT } from '@angular/core';
import { routes } from './app.routes';
import { Line } from './line/line';
import { Point } from './point/point';
import { Home } from './home/home';
import { Seo } from './seo';
import { LINE_SECTIONS, POINTE_SECTIONS } from './sections';

describe('section URLs', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    TestBed.inject(Seo).init();
  });

  const meta = (name: string) =>
    TestBed.inject(DOCUMENT).head.querySelector<HTMLMetaElement>(`meta[name="${name}"]`)?.content;
  const canonical = () =>
    TestBed.inject(DOCUMENT).head.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;

  it('every section path has an element with that id on its page', async () => {
    const harness = await RouterTestingHarness.create();
    for (const [page, sections] of [
      ['/the-line', LINE_SECTIONS],
      ['/the-pointe', POINTE_SECTIONS],
    ] as const) {
      for (const s of sections) {
        await harness.navigateByUrl(`${page}/${s.path}`);
        expect(harness.routeNativeElement?.querySelector(`#${s.path}`), `${page}/${s.path}`).toBeTruthy();
      }
    }
  });

  it('a section URL shows its page with its own title, description and canonical URL', async () => {
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/the-pointe/villas', Point);

    expect(TestBed.inject(Title).getTitle()).toBe('Villas — The Pointe | Terminus');
    expect(meta('description')).toContain('Villas at The Pointe');
    expect(meta('keywords')).toContain('The Pointe villas');
    expect(canonical()).toBe('https://terminus-group.keyonprop.com/the-pointe/villas');

    // moving to another section keeps the same page (no re-render, form input kept)
    expect(await harness.navigateByUrl('/the-pointe/contact-us', Point)).toBe(page);
    expect(TestBed.inject(Title).getTitle()).toBe('Contact Us — The Pointe | Terminus');
  });

  it('the project page itself still works, and unknown sections go home', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/the-line', Line);
    expect(canonical()).toBe('https://terminus-group.keyonprop.com/the-line');
    await harness.navigateByUrl('/the-line/nope', Home);
  });
});
