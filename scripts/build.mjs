import { cp, mkdir, readFile, realpath, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = await realpath(fileURLToPath(new URL('..', import.meta.url)));
const output = path.resolve(root, 'dist');
if (path.dirname(output) !== root || path.basename(output) !== 'dist') {
  throw new Error('Build output must be the dist directory inside this project.');
}
const config = JSON.parse(await readFile(path.join(root, 'site.config.json'), 'utf8'));
const { version } = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
const origin = new URL(config.origin).origin;
const pages = [
  { key: 'overview', route: '/', label: 'Overview', title: 'Sonic Shielding Support', description: 'Sonic Shielding setup, features, troubleshooting, and privacy information for Chrome and Brave.', style: 'overview.css' },
  { key: 'home', route: '/home/', label: 'Extension home', title: 'Get started | Sonic Shielding Support', description: 'Set up Sonic Shielding in Chrome or Brave and learn how to protect individual browser tabs.', style: 'info.css' },
  { key: 'support', route: '/support/', label: 'Support', title: 'Troubleshooting | Sonic Shielding Support', description: 'Troubleshoot Sonic Shielding tab protection, speech settings, tones, and browser audio.', style: 'info.css' },
  { key: 'privacy', route: '/privacy/', label: 'Privacy policy', title: 'Privacy policy | Sonic Shielding Support', description: 'How Sonic Shielding processes audio and stores settings locally on your device.', style: 'info.css' },
];

const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const navigation = current => pages.map(page => `<a href="${page.route}"${page.route === current ? ' aria-current="page"' : ''}>${page.label}</a>`).join('\n          ');
function document(page, body) {
  const canonical = new URL(page.route, origin).href;
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="${escape(page.description)}">
    <meta name="robots" content="noindex, nofollow">
    <meta name="theme-color" content="#24568a">
    <title>${escape(page.title)}</title>
    <link rel="canonical" href="${escape(canonical)}">
    <link rel="icon" type="image/png" sizes="32x32" href="/assets/projects/sonic-shielding/shield-icon-32.png">
    <link rel="stylesheet" href="/styles/base.css">
    <link rel="stylesheet" href="/styles/${page.style}">
    <script src="/site.js" defer></script>
  </head>
  <body>
    <a class="skip-link" href="#main-content">Skip to content</a>
    <header class="site-header">
      <div class="site-header-inner">
        <a class="site-brand" href="/"><img src="/assets/projects/sonic-shielding/shield-icon-128.png" alt="" width="40" height="40"><span>${escape(config.name)}</span></a>
        <span class="beta-badge">Beta</span>
        <nav class="site-nav" aria-label="Main navigation">
          ${navigation(page.route)}
        </nav>
      </div>
    </header>
${body}
    <footer class="site-footer">
      <p>Sonic Shielding Support · Beta · Version ${escape(version)}</p>
      ${page.key === 'overview' ? `<aside class="site-partnership" aria-label="Site credits">
        <p class="whimsy-credit">
          <span>Website created in partnership with</span>
          <a class="whimsy-logo-frame" href="https://ExperienceWhimsy.com" aria-label="Visit Experience Whimsy"><img class="whimsy-logo" src="/assets/whimsy/logo.png" alt="Whimsy" width="5000" height="5000" loading="lazy"></a>
          <a class="whimsy-website-link" href="https://ExperienceWhimsy.com">ExperienceWhimsy.com</a>
        </p>
      </aside>` : ''}
    </footer>
  </body>
</html>
`;
}

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(path.join(root, 'public'), output, { recursive: true });
await cp(path.join(root, 'src/styles'), path.join(output, 'styles'), { recursive: true });
for (const page of pages) {
  let body = await readFile(path.join(root, 'src/pages', `${page.key}.html`), 'utf8');
  body = body.replace('<main ', '<main id="main-content" tabindex="-1" ')
    .replaceAll('/projects/sonic-shielding/home', '/home/')
    .replaceAll('/projects/sonic-shielding/support', '/support/')
    .replaceAll('/projects/sonic-shielding/privacy', '/privacy/')
    .replaceAll('href="/projects/sonic-shielding"', 'href="/"')
    .replace(' [muted]="true"', ' controls');
  const directory = path.join(output, page.route);
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, 'index.html'), document(page, body));
}
const missingPage = { route: '/404', label: 'Page not found', title: 'Page not found | Sonic Shielding Support', description: 'This page could not be found.', style: 'info.css' };
const missingBody = '<main id="main-content" tabindex="-1" class="sonic-info-page"><div class="page-shell info-stack narrow"><section class="content-card"><p class="eyebrow">Page not found</p><h1>Let’s get you back on track.</h1><p>Visit the <a href="/">Sonic Shielding overview</a> or find help on the <a href="/support/">support page</a>.</p></section></div></main>';
await writeFile(path.join(output, '404.html'), document(missingPage, missingBody));
await writeFile(path.join(output, 'version.json'), `${JSON.stringify({ name: config.name, version, channel: 'beta' }, null, 2)}\n`);
console.log(`Built ${pages.length} pages and a custom missing-page response in ${output}.`);
