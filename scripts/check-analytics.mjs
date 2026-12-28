import assert from 'node:assert/strict';
import { initAnalytics, track } from '../src/scripts/analytics.js';

const handlers = {};
const scripts = [];
const stored = new Map();
const panel = {
  hidden: true,
  querySelector(selector) {
    return {
      addEventListener(_, callback) {
        handlers[selector] = callback;
      },
      focus() {},
    };
  },
};
globalThis.window = {};
globalThis.location = { hostname: 'nuviklabs.com', reload() {} };
globalThis.localStorage = {
  getItem: (key) => stored.get(key),
  setItem: (key, value) => stored.set(key, value),
};
globalThis.document = {
  cookie: '',
  querySelector: () => panel,
  querySelectorAll: () => [],
  addEventListener() {},
  createElement: () => ({}),
  head: { append: (script) => scripts.push(script) },
};
initAnalytics();
assert.equal(panel.hidden, false);
assert.equal(scripts.length, 0);
track('quote_start', { service: 'web' });
assert.equal(window.dataLayer, undefined);
handlers['[data-analytics-reject]']();
assert.equal(scripts.length, 0);
handlers['[data-analytics-accept]']();
assert.equal(scripts[0].src, 'https://www.googletagmanager.com/gtag/js?id=G-HPCWSEF8QB');
track('quote_complete', { service: 'web', message: 'private text', budget: '3000' });
assert.deepEqual(Array.from(window.dataLayer.at(-1)), ['event', 'quote_complete', { service_type: 'web' }]);
track('whatsapp_click', { source: 'quote', link_url: 'https://wa.me/123?text=private' });
assert.deepEqual(Array.from(window.dataLayer.at(-1)), [
  'event',
  'whatsapp_click',
  { contact_source: 'quote' },
]);
handlers['[data-analytics-reject]']();
const count = window.dataLayer.length;
track('quote_start');
assert.equal(window.dataLayer.length, count);
assert.equal(window['ga-disable-G-HPCWSEF8QB'], true);
console.log('OK analytics: opt-in, opt-out, event allowlist and no quote contents');
