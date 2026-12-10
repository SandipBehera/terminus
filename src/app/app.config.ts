import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { ROUTES, provideRouter, withInMemoryScrolling } from '@angular/router';
import { routesFor } from './app.routes';
import { Seo } from './seo';
import { SectionScroller } from './sections';
import { CURRENT_PROJECT } from './site';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // open each page at the top; restore position on back/forward;
    // jump to the section for old #hash links (e.g. /#amenities)
    provideRouter(
      [],
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' }),
    ),
    // the main site and each project's own site (terminus-theline.keyonprop.com, …) have their own routes
    { provide: ROUTES, multi: true, useFactory: () => routesFor(inject(CURRENT_PROJECT)) },
    provideAppInitializer(() => inject(Seo).init()),
    // section URLs (e.g. terminus-thepointe.keyonprop.com/villas) scroll to their section
    provideAppInitializer(() => inject(SectionScroller).init()),
  ],
};
