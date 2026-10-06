# Web metadata and browser icons

The public assets include SVG and ICO favicons, a 180px Apple touch icon, 192px and 512px application icons, a maskable icon, and a 1200×630 social preview. All use the Whazzonline mark and green brand background.

`src/shared/seo/RouteMetadata.tsx` updates page titles, descriptions, canonical URLs and social tags when routes change. Private account and management routes use `noindex, nofollow`; `public/robots.txt` also excludes those routes. These tags supplement authentication and do not enforce access control.

Canonical URLs default to `https://whazzonline.com`. Set `VITE_PUBLIC_SITE_URL` at build time when publishing to another public domain. Share crawlers that do not execute JavaScript receive the site metadata in `index.html`; product-specific server rendering is not currently implemented.
