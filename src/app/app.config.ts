import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { routes } from './app.routes';
import { Seo } from './seo';
import { SectionScroller } from './sections';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // open each page at the top; restore position on back/forward;
    // jump to the section for old #hash links (e.g. /the-pointe#amenities)
    provideRouter(
      routes,
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' }),
    ),
    provideAppInitializer(() => inject(Seo).init()),
    // section URLs (e.g. /the-pointe/villas) scroll to their section
    provideAppInitializer(() => inject(SectionScroller).init()),
  ],
};
