import { DOCUMENT, Injectable, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { ActivatedRouteSnapshot, NavigationEnd, Router, TitleStrategy } from '@angular/router';
import { filter } from 'rxjs';
import { SECTIONS } from './sections';
import { CURRENT_PROJECT, PROJECT_KEYS, PROJECT_NAMES, SITE_NAME, canonicalOrigin } from './site';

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
 * metadata. Clear, distinct pages are what Google builds sitelinks from. URLs use the address of the
 * site being viewed: the main Terminus site or a project's own site (see site.ts).
 */
@Injectable({ providedIn: 'root' })
export class Seo {
  private readonly router = inject(Router);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);
  private readonly titleStrategy = inject(TitleStrategy);
  private readonly project = inject(CURRENT_PROJECT);
  private readonly origin = canonicalOrigin(this.project);

  init(): void {
    this.setSiteData();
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
      if (own.breadcrumb) crumbs.push({ name: own.breadcrumb, url: this.origin + (crumbPath || '/') });
    }

    const path = this.router.url.split(/[?#]/)[0];
    const url = this.origin + path;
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
    this.setTag('property', 'og:image', data.image && `${this.origin}/${data.image}`);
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

  /**
   * BreadcrumbList JSON-LD: shows as "The Line › Amenities" in search results. A project site's page
   * is its own first crumb; on the main site the trail starts at Terminus.
   */
  private setBreadcrumb(crumbs: Crumb[]): void {
    const trail = this.project ? crumbs : [{ name: SITE_NAME, url: `${this.origin}/` }, ...crumbs];
    this.setJsonLd(
      'seo-breadcrumb',
      trail.length < 2
        ? undefined
        : {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: trail.map((c, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: c.name,
              item: c.url,
            })),
          },
    );
  }

  /**
   * WebSite and navigation JSON-LD for the site being viewed, to help search engines pick sitelinks:
   * a project's sections on its own site, the projects on the main site. The Organization it names
   * as publisher is in index.html.
   */
  private setSiteData(): void {
    const name = this.project ? PROJECT_NAMES[this.project] : SITE_NAME;
    const links = this.project
      ? SECTIONS[this.project].map((s) => ({ name: `${name} ${s.label}`, url: `${this.origin}/${s.path}` }))
      : PROJECT_KEYS.map((p) => ({ name: PROJECT_NAMES[p], url: `${canonicalOrigin(p)}/` }));
    this.setJsonLd('seo-site', {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          '@id': `${this.origin}/#website`,
          name,
          url: `${this.origin}/`,
          publisher: { '@id': `${canonicalOrigin(undefined)}/#organization` },
        },
        {
          '@type': 'ItemList',
          name: `${name} site navigation`,
          itemListElement: links.map((l, i) => ({
            '@type': 'SiteNavigationElement',
            position: i + 1,
            name: l.name,
            url: l.url,
          })),
        },
      ],
    });
  }

  /** Replaces the JSON-LD script with this id, or removes it when there is no data. */
  private setJsonLd(id: string, data: object | undefined): void {
    this.document.getElementById(id)?.remove();
    if (!data) return;
    const script = this.document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(data);
    this.document.head.appendChild(script);
  }
}
