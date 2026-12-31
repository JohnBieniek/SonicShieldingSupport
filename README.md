# Sonic Shielding Support

The standalone Sonic Shielding website: product overview, extension setup, troubleshooting, and privacy policy.

Beta: https://sonic-shielding-support-beta.johnbieniekgt.workers.dev

Repository: https://github.com/JohnBieniek/SonicShieldingSupport

The extension itself remains at https://github.com/JohnBieniek/SonicShielding.

## Development

Use Node.js 22 or later.

```sh
npm ci
npm run check
npm run dev
```

`npm run check` builds `dist/` and verifies every generated page's internal links, asset references, document landmarks, page headings, beta indexing rules, version, preserved support email, and absence of Angular template syntax.

The source HTML lives in `src/pages/`. `scripts/build.mjs` wraps those pages in standalone HTML and remaps the former portfolio URLs. Shared styles live in `src/styles/`; original images and the existing advertisement video live in `public/assets/projects/sonic-shielding/`.

## Beta deployment

The extracted site continues the source project's Wrangler static-assets workflow. The sole target is the `sonic-shielding-support-beta` Cloudflare Worker on its `workers.dev` hostname. It has no custom domain, application backend, Worker script, database binding, or secret requirement. Account authentication is needed only for deployment.

```sh
npm run deploy:check
npm run deploy:beta
```

The build command is `npm run check`; the deploy command is `npx wrangler deploy`. `wrangler.jsonc` points at the generated `dist/` directory. Folder routes receive trailing slashes, and unknown URLs return the custom missing-page response with a proper missing-page status.

The beta is public but excluded from search indexing using HTML metadata, `robots.txt`, and `X-Robots-Tag`. Update `site.config.json` when the intended hostname or release channel changes. Increment `package.json` and the lockfile version for each subsequent release; the build derives the visible footer and `version.json` from that version.

Cloudflare routing reference: https://developers.cloudflare.com/workers/static-assets/routing/static-site-generation/

## Source and scope

Extracted from `JohnBieniek/JohnsPortfolio` after comparing the Sonic Shielding content against refreshed `origin/develop` commit `441c23b`. The extraction preserves the existing product copy, support email, privacy policy, screenshots, logo, advertisement, and page styles. Its original four routes were `/projects/sonic-shielding`, `/projects/sonic-shielding/home`, `/projects/sonic-shielding/support`, and `/projects/sonic-shielding/privacy`.

Those paths redirect to the corresponding standalone pages on this site. The existing portfolio remains unchanged and continues to host its own pages during beta. Extension-store listing changes and a production-domain migration are separate from this beta release.

The support page retains `Contact@JohnBieniek.com` through a mail link. No support form or email-routing backend is introduced. The original advertisement starts muted, adds standard playback controls, and pauses automatically when reduced motion is requested.
