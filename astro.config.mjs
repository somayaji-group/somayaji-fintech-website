import { defineConfig } from 'astro/config';

// The live address of this website. Change only when the domain changes.
export default defineConfig({
  site: 'https://somayaji-fintech.com',
  trailingSlash: 'ignore',
  build: {
    format: 'directory',
    // Keep all CSS in external files so the strict Content-Security-Policy works.
    inlineStylesheets: 'never',
  },
});
