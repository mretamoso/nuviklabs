import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import sharp from 'sharp';
import { config } from '../src/config.js';
import { isValidBudget } from '../src/budget.js';
import astro from '../astro.config.mjs';

const read = (path) => readFileSync('dist' + path, 'utf8');
for (const budget of [
  '',
  '2500',
  '2.500,50',
  '2,500.50',
  '2 500',
  '2\u202f500',
  '2500–3500',
  '2.500 a 3.500',
  '2,500 to 3,500',
]) {
  assert.equal(isValidBudget(budget), true, 'Valid optional budget: ' + budget);
}
for (const budget of [
  'abc',
  '2500 PEN',
  '0',
  '-2500',
  '3,500–2,500',
  '1,2,3',
  '2500–',
  '2500–3500–4000',
  '2e3',
]) {
  assert.equal(isValidBudget(budget), false, 'Invalid optional budget: ' + budget);
}
const url = (path) => new URL(path, astro.site).href;
const map = read('/sitemap.xml');
assert.equal((map.match(/<loc>/g) || []).length, 2);
assert.ok(read('/robots.txt').includes('Sitemap: ' + url('/sitemap.xml')));
assert.ok(read('/404.html').includes('noindex'));
assert.ok(!map.includes('404'));
assert.ok(!existsSync('dist/assets/blackbox.webp'), 'Blackbox artwork must stay out of the published site');
const image = await sharp('dist/og-nuvik.jpg').metadata();
assert.deepEqual([image.width, image.height], [1200, 630]);
for (const [path, lang, headline] of [
  ['/', 'es-PE', 'De la idea al producto.'],
  ['/en/', 'en', 'From idea to product.'],
]) {
  const html = read(path + 'index.html');
  const contains = (part) => assert.ok(html.includes(part), 'Missing ' + part + ' in ' + path);
  contains('<html lang="' + lang + '"');
  contains('<link rel="canonical" href="' + url(path) + '"');
  contains('property="og:url" content="' + url(path) + '"');
  contains('property="og:image" content="' + url('/og-nuvik.jpg') + '"');
  contains('name="twitter:card" content="summary_large_image"');
  contains('name="robots" content="index,follow');
  assert.match(html, /<meta name="description" content="[^"]{90,165}"/);
  assert.match(html, /<title>[^<]{20,65}Nuvik Labs<\/title>/);
  assert.ok(map.includes('<loc>' + url(path) + '</loc>'));
  for (const [code, route] of [
    ['es-PE', '/'],
    ['en', '/en/'],
    ['x-default', '/'],
  ]) {
    const alt = 'hreflang="' + code + '" href="' + url(route) + '"';
    contains(alt);
    assert.ok(map.includes(alt));
  }
  const headings = [...html.matchAll(/<h1\b[^>]*>(.*?)<\/h1>/gs)];
  assert.equal(headings.length, 1);
  assert.equal(
    headings[0][1]
      .replace(/<[^>]+>/g, '')
      .trim()
      .replace(/\s+/g, ' '),
    headline,
  );
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1])['@graph'];
  assert.equal(graph.find((n) => n['@type'] === 'WebPage').url, url(path));
  assert.equal(graph.filter((n) => n['@type'] === 'Service').length, 4);
  assert.equal(graph.find((n) => n['@type'] === 'Organization').telephone, '+' + config.whatsapp);
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length);
  for (const [, id] of html.matchAll(/(?:href="#|aria-labelledby="|aria-controls=")([^"]+)"/g)) {
    assert.ok(ids.includes(id), 'Missing anchor ' + id);
  }
  for (const [, asset] of html.matchAll(/(?:src="|href="|url\(["']?)(\/[^"')\s]+)/g)) {
    assert.ok(existsSync('dist' + asset), 'Missing asset ' + asset);
  }
  for (const [img] of html.matchAll(/<img\b[^>]*>/g)) {
    assert.match(img, /width="\d+"/);
    assert.match(img, /height="\d+"/);
    assert.match(img, /alt="/);
  }
  const links = [...html.matchAll(/href="https:\/\/wa\.me\/(\d+)\?text=([^"]+)"/g)];
  assert.equal(links.length, 4);
  const services = html.match(/<section[^>]*id="servicios"[^>]*>([\s\S]*?)<\/section>/)[1];
  assert.equal((services.match(/<article\b/g) || []).length, 4);
  for (const [article] of services.matchAll(/<article\b[^>]*>[\s\S]*?<\/article>/g)) {
    assert.equal((article.match(/class="service-open"/g) || []).length, 1);
    assert.match(article, /<use href="#service-/);
    assert.match(article, /class="service-plus"/);
  }
  assert.equal((services.match(/<button\b/g) || []).length, 4);
  assert.match(services, /<a class="button quote-open"/);
  assert.doesNotMatch(services, /action-arrow/);
  const hero = html.match(/<section[^>]*class="hero hero-minimal home-hero"[^>]*>([\s\S]*?)<\/section>/)[1];
  assert.doesNotMatch(hero, /action-arrow/);
  const contact = html.match(/<section[^>]*id="contacto"[^>]*>([\s\S]*?)<\/section>/)[1];
  assert.match(contact, /class="secondary quote-open contact-quote"/);
  assert.doesNotMatch(contact, /action-arrow/);
  assert.match(services, lang === 'en' ? /Request a quote/ : /Cotizar un proyecto/);
  assert.doesNotMatch(html, /class="project-card"|#proyectos|blackbox|bookings?|reservas?|servicios\.webp/i);
  const construction = lang === 'en' ? '/en/projects/under-construction/' : '/proyectos/en-construccion/';
  const comingSoonPage = read(construction + 'index.html');
  assert.match(comingSoonPage, lang === 'en' ? /Under construction/ : /En construcción/);
  assert.ok(comingSoonPage.includes('href="' + path + '"'));
  contains('class="hero-demo-link" href="#servicios"');
  contains('<dialog id="service" aria-labelledby="service-title"');
  contains('aria-describedby="send-note"');
  contains('data-analytics-panel');
  contains('data-analytics-settings');
  assert.doesNotMatch(html, /<script[^>]+src="https:\/\/www\.googletagmanager\.com/);
  for (const [, phone, msg] of links) {
    assert.equal(phone, config.whatsapp);
    assert.ok(decodeURIComponent(msg).startsWith(lang === 'en' ? 'Hi Nuvik' : 'Hola, Nuvik'));
  }
  contains('data-light="eclipse"');
  contains('class="icon action-arrow"');
  contains('class="parts"');
  contains('class="marks" aria-hidden="true"');
  contains('Vue');
  contains('Astro');
  assert.equal((html.match(/data:font\/woff;base64/g) || []).length, 2);
  assert.doesNotMatch(html, /font-display:swap|rel="stylesheet"|nuviklabs\.com|localhost|�/);
  const js = read(html.match(/<script type="module" src="([^"]+)"/)[1]);
  assert.doesNotMatch(js, /createTreeWalker|document.title|\.reveal/);
  assert.match(js, /showModal/);
  console.log('OK ' + path + '  SEO, idioma, imágenes, enlaces, WhatsApp y primera carga');
}
console.log('OK sitemap, robots, tarjeta social y página 404');
await import('./check-analytics.mjs');

