// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { defaultLocale, locales } from './src/i18n/config.ts';

// https://astro.build/config
export default defineConfig({
  // Absolute URLs are needed for hreflang alternates and structured data.
  site: 'https://dentalrepic.com',
  i18n: {
    locales: [...locales],
    defaultLocale,
    routing: {
      // The default locale is served from the site root without a prefix.
      prefixDefaultLocale: false,
    },
  },
  integrations: [
    // Writes /sitemap-index.xml at build time, with hreflang links between the
    // language versions of each page. Pages that exist in only some languages
    // (the service detail pages) are linked only to the versions that exist,
    // because the sitemap is built from the pages actually generated.
    sitemap({
      filter: (page) => !/\/404\/?$/.test(new URL(page).pathname),
      i18n: {
        defaultLocale,
        locales: Object.fromEntries(locales.map((locale) => [locale, locale])),
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
