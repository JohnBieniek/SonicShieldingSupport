import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const output = path.join(root, 'dist');
const config = JSON.parse(await readFile(path.join(root, 'site.config.json'), 'utf8'));
const { version } = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
const origin = new URL(config.origin).origin;
async function files(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  return (await Promise.all(entries.map(entry => entry.isDirectory() ? files(path.join(directory, entry.name)) : path.join(directory, entry.name)))).flat();
}
async function resolveLocal(url, source) {
  const decoded = decodeURIComponent(url.pathname);
  const relative = decoded.replace(/^\/+/, '');
  const candidate = path.resolve(output, relative);
  assert(candidate.startsWith(`${output}${path.sep}`) || candidate === output, `${source}: local link escapes output`);
  for (const item of [candidate, path.join(candidate, 'index.html'), `${candidate}.html`]) {
    try { if ((await stat(item)).isFile()) return item; } catch { /* Try the next HTML form. */ }
  }
  throw new Error(`${source}: missing internal target ${url.pathname}`);
}

const allFiles = await files(output);
const htmlFiles = allFiles.filter(file => file.endsWith('.html'));
assert.equal(htmlFiles.length, 5, 'Expected four site pages and one missing-page template');
let links = 0;
for (const filename of htmlFiles) {
  const html = await readFile(filename, 'utf8');
  const relative = path.relative(output, filename).replaceAll(path.sep, '/');
  const route = relative === 'index.html' ? '/' : relative.replace(/index\.html$/, '');
  const pageUrl = new URL(route, `${origin}/`);
  assert.match(html, /<!doctype html>/i, `${relative}: missing doctype`);
  assert.match(html, /<html lang="en">/, `${relative}: missing document language`);
  assert.equal((html.match(/<h1\b/g) ?? []).length, 1, `${relative}: expected one main heading`);
  assert.equal((html.match(/<main\b/g) ?? []).length, 1, `${relative}: expected one main landmark`);
  assert.match(html, /<meta name="robots" content="noindex, nofollow">/, `${relative}: missing beta indexing rule`);
  assert(html.includes(`Version ${version}`), `${relative}: incorrect visible version`);
  assert(!/<app-|\[muted\]|\[items\]|\*ng|routerLink|\{\{/i.test(html), `${relative}: Angular syntax remains`);
  assert(!/href="\/projects\/sonic-shielding/.test(html), `${relative}: old internal page path remains`);
  for (const match of html.matchAll(/<(?:a|link|img|script|source|video)\b[^>]*\b(?:href|src|poster)="([^"]+)"/g)) {
    const value = match[1].replaceAll('&amp;', '&');
    const url = new URL(value, pageUrl);
    if (!['http:', 'https:'].includes(url.protocol) || url.origin !== origin) continue;
    const target = await resolveLocal(url, relative);
    if (url.hash) {
      const targetHtml = await readFile(target, 'utf8');
      assert(targetHtml.includes(`id="${decodeURIComponent(url.hash.slice(1))}"`), `${relative}: missing anchor ${url.hash}`);
    }
    links += 1;
  }
  for (const image of html.matchAll(/<img\b[^>]*>/g)) assert(/\balt="[^"]*"/.test(image[0]), `${relative}: image has no alt attribute`);
}
const overview = await readFile(path.join(output, 'index.html'), 'utf8');
assert.match(overview, /<video[^>]*\bmuted\b[^>]*\bcontrols\b/, 'Overview video must start muted and provide playback controls');
const support = await readFile(path.join(output, 'support/index.html'), 'utf8');
assert(support.includes('mailto:Contact@JohnBieniek.com?subject=Sonic%20Shielding%20Support'), 'Existing support email must be preserved');
const redirects = await readFile(path.join(output, '_redirects'), 'utf8');
for (const line of redirects.trim().split(/\r?\n/)) {
  const [source, destination, status] = line.split(/\s+/);
  assert.equal(status, '301', `Unexpected redirect status for ${source}`);
  await resolveLocal(new URL(destination, origin), '_redirects');
}
const headers = await readFile(path.join(output, '_headers'), 'utf8');
assert.match(headers, /X-Robots-Tag: noindex, nofollow/, 'Missing beta robots header');
const deployedVersion = JSON.parse(await readFile(path.join(output, 'version.json'), 'utf8'));
assert.equal(deployedVersion.version, version, 'Version metadata does not match package');
console.log(`Verified ${htmlFiles.length} HTML documents, ${links} internal references, redirects, accessible landmarks, muted video, and beta version ${version}.`);
