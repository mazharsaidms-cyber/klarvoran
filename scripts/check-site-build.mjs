import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

const pages = new Map();
const dynamicRoutes = new Set(['/teilnehmer', '/coach']);
const appPaths = JSON.parse(await readFile('.next/server/app-paths-manifest.json', 'utf8'));
const routes = Object.keys(appPaths).filter((route) => route.endsWith('/page') && !route.startsWith('/_')).map((route) => route.slice(0, -5) || '/');
for (const route of routes.filter((route) => !dynamicRoutes.has(route))) {
  const response = await fetch(new URL(route, process.env.SITE_QA_URL), { signal: AbortSignal.timeout(20000) });
  assert.equal(response.status, 200, route);
  pages.set(route, new JSDOM(await response.text()));
}
assert.equal(pages.size, 22, 'All public content pages must be covered');
let linkCount = 0;
for (const [route, dom] of pages) {
  const document = dom.window.document;
  assert.equal(document.querySelectorAll('h1').length, 1, `${route}: exactly one H1`);
  assert.ok(document.title.trim(), `${route}: title`);
  assert.ok(document.querySelector('meta[name="description"]')?.content, `${route}: description`);
  assert.equal(new URL(document.querySelector('link[rel="canonical"]').href).pathname, route, `${route}: canonical path`);
  if (!document.querySelector('meta[name="robots"]')?.content.includes('noindex')) {
    assert.equal(document.querySelector('meta[property="og:title"]')?.content, document.title, `${route}: social title`);
  }
  const ids = [...document.querySelectorAll('[id]')].map((node) => node.id);
  assert.equal(ids.length, new Set(ids).size, `${route}: no duplicate IDs`);
  for (const script of document.querySelectorAll('script[type="application/ld+json"]')) JSON.parse(script.textContent);
  for (const image of document.images) {
    assert.ok(image.hasAttribute('alt'), `${route}: image alt`);
    const url = new URL(image.getAttribute('src'), 'https://www.klarvoran.de');
    const original = url.pathname === '/_next/image' ? url.searchParams.get('url') : url.pathname;
    assert.ok((await stat(path.join('public', original))).isFile(), `${route}: image source ${original}`);
    assert.ok(image.hasAttribute('width') && image.hasAttribute('height'), `${route}: reserved image space`);
  }
  for (const link of document.querySelectorAll('a[href]')) {
    linkCount++;
    const target = new URL(link.getAttribute('href'), `https://www.klarvoran.de${route}`);
    if (link.target === '_blank') assert.ok(link.rel.includes('noopener'), `${route}: external window isolation`);
    if (target.origin !== 'https://www.klarvoran.de') continue;
    const targetPage = pages.get(target.pathname);
    if (targetPage) {
      if (target.hash) assert.ok(targetPage.window.document.getElementById(decodeURIComponent(target.hash.slice(1))), `${route}: target ${link.href}`);
    } else if (!dynamicRoutes.has(target.pathname)) {
      assert.ok((await stat(path.join('public', decodeURIComponent(target.pathname)))).isFile(), `${route}: linked file`);
    }
  }
  for (const control of document.querySelectorAll('input:not([type="hidden"]),textarea,select')) {
    if (control.type === 'radio') assert.ok(control.closest('fieldset')?.querySelector('legend'), `${route}: radio group label`);
    else assert.ok(control.labels?.length, `${route}: field label`);
  }
}
for (const dom of pages.values()) dom.window.close();
console.log(`${pages.size} pages: headings, metadata, canonicals, structured data, image dimensions, form labels and ${linkCount} links passed.`);
