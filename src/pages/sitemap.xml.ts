// Builds /sitemap.xml from every page in src/pages automatically.
import type { APIRoute } from 'astro';

const pages = import.meta.glob('./**/*.astro', { eager: false });
// Pages kept out of search results (they carry noindex), so they are not listed here.
const hidden = ['404', 'terms', 'privacy', 'cookies', 'disclaimer', 'home-option-1', 'home-option-2', 'home-option-3', 'home-option-4', 'home-option-5', 'home-option-6'];

export const GET: APIRoute = ({ site }) => {
  const urls = Object.keys(pages)
    .map((p) => p.replace(/^\.\//, '').replace(/\.astro$/, ''))
    .filter((p) => !hidden.includes(p))
    .map((p) => (p === 'index' ? '' : p.replace(/\/index$/, '') + '/'))
    .sort()
    .map((p) => `  <url><loc>${new URL('/' + p, site).href}</loc></url>`)
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
};
