import type { APIRoute } from 'astro';
export const GET: APIRoute = ({ site }) => {
  const pages = ['/', '/en/'].map((path) => new URL(path, site).href);
  const entries = pages
    .map(
      (url) => `  <url>
    <loc>${url}</loc>
    <xhtml:link rel="alternate" hreflang="es-PE" href="${pages[0]}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${pages[1]}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${pages[0]}"/>
  </url>`,
    )
    .join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries}
</urlset>`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
