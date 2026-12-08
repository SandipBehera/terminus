import { DOCUMENT, Injectable, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { ActivatedRouteSnapshot, NavigationEnd, Router, TitleStrategy } from '@angular/router';
import { filter } from 'rxjs';

export const SITE_URL = 'https://terminus-group.keyonprop.com';
export const SITE_NAME = 'Terminus';

/** Per-route SEO settings, read from a route's `data`. */
export interface SeoData {
  description?: string;
  keywords?: string;
  /** Image path relative to the site root, used for link previews. */
  image?: string;
  /** Breadcrumb label for this page (Terminus › <label>). */
  breadcrumb?: string;
  /** Keep the page out of search results. */
  noindex?: boolean;
  /** Id of the page section this route scrolls to (see sections.ts). */
  section?: string;
}

interface Crumb {
  name: string;
  url: string;
}

/**
 * Applies the active route's description, keywords, canonical URL, social tags and
 * breadcrumb structured data after every navigation, so each page is indexed with its own
 * metadata. Clear, distinct pages are what Google builds sitelinks from.
 */
@Injectable({ providedIn: 'root' })
export class Seo {
  private readonly router = inject(Router);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);
  private readonly titleStrategy = inject(TitleStrategy);

  init(): void {
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(() => this.apply());
  }

  private apply(): void {
    // Merge data from the outer route to the inner one (a section overrides its page),
    // and collect a breadcrumb for each level that names one.
    let data: SeoData = {};
    const crumbs: Crumb[] = [];
    let crumbPath = '';
    for (
      let route: ActivatedRouteSnapshot | null = this.router.routerState.snapshot.root;
      route;
      route = route.firstChild
    ) {
      const own = (route.routeConfig?.data ?? {}) as SeoData;
      data = { ...data, ...own };
      const segments = route.url.map((s) => s.path).join('/');
      if (segments) crumbPath += '/' + segments;
      if (own.breadcrumb) crumbs.push({ name: own.breadcrumb, url: SITE_URL + crumbPath });
    }

    const path = this.router.url.split(/[?#]/)[0];
    const url = SITE_URL + (path === '/' ? '/' : path);
    // The router sets document.title only after NavigationEnd, so build it from the route.
    const title =
      this.titleStrategy.buildTitle(this.router.routerState.snapshot) ?? this.document.title;

    this.setTag('name', 'robots', data.noindex ? 'noindex, nofollow' : 'index, follow');
    this.setTag('name', 'description', data.description);
    this.setTag('name', 'keywords', data.keywords);
    this.setTag('property', 'og:type', 'website');
    this.setTag('property', 'og:site_name', SITE_NAME);
    this.setTag('property', 'og:title', title);
    this.setTag('property', 'og:description', data.description);
    this.setTag('property', 'og:url', url);
    this.setTag('property', 'og:image', data.image && `${SITE_URL}/${data.image}`);
    this.setTag('name', 'twitter:card', 'summary_large_image');

    this.setCanonical(data.noindex ? undefined : url);
    this.setBreadcrumb(data.noindex ? [] : crumbs);
  }

  private setTag(attr: 'name' | 'property', key: string, content: string | undefined): void {
    const selector = `${attr}="${key}"`;
    if (content) this.meta.updateTag({ [attr]: key, content }, selector);
    else this.meta.removeTag(selector);
  }

  private setCanonical(url: string | undefined): void {
    let link = this.document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!url) {
      link?.remove();
      return;
    }
    if (!link) {
      link = this.document.createElement('link');
      link.rel = 'canonical';
      this.document.head.appendChild(link);
    }
    link.href = url;
  }

  /** BreadcrumbList JSON-LD: shows as "Terminus › The Line › Amenities" in search results. */
  private setBreadcrumb(crumbs: Crumb[]): void {
    const id = 'seo-breadcrumb';
    this.document.getElementById(id)?.remove();
    if (!crumbs.length) return;

    const script = this.document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [{ name: SITE_NAME, url: `${SITE_URL}/` }, ...crumbs].map((c, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: c.name,
        item: c.url,
      })),
    });
    this.document.head.appendChild(script);
  }
}
