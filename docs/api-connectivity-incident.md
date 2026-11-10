# API connection incident — 10 November 2026

## Confirmed defect and production evidence

Both https://whazzonline.com and https://www.whazzonline.com returned HTTP 200 with the same Vite entry asset, `/assets/index-D-8_ECoZ.js`; www did not redirect to the apex address. The downloaded deployed JavaScript references `https://api.whazzonline.com`, matching `.github/workflows/deploy.yml`.

The backend `src/main.ts` allowed the apex origin but omitted www. Live probes reproduced this policy:

| Request | Origin | Result |
| --- | --- | --- |
| GET /buyer/marketplace | apex | 200 JSON; Access-Control-Allow-Origin matches apex |
| OPTIONS /auth/login, POST, content-type + authorization | apex | 204; matching origin, methods and requested headers |
| OPTIONS /auth/login, POST, content-type | www | 204; **no Access-Control-Allow-Origin** |
| GET /merchants/stories | www | 200 JSON; **no Access-Control-Allow-Origin** |
| GET /merchants/stories | apex | 200 JSON; matching origin |
| GET /auth/me without a token | apex | 401; matching origin |
| POST /auth/login with an empty object, no credentials | apex | 400 validation response; matching origin |

A 200 or 204 is insufficient when the required origin header is absent. Browsers cannot expose these responses to JavaScript. This demonstrably breaks both guest data loading and login from www, including first visits. It is an origin-specific failure: there is no evidence that Samsung itself causes it. Confirm affected users' exact address before attributing every report to this defect.

One later marketplace probe timed out after 20 seconds. It cannot distinguish local/network delay from backend/database delay. The shared transport now bounds slow requests and retries reads once; persistent failures still require server logs.

## Hosting, DNS, TLS and database boundaries

At inspection `api.whazzonline.com` resolved to IPv4 `69.57.162.29`; no AAAA answer was returned by the local resolver. HTTPS requests validated through the local curl trust store. Responses showed LiteSpeed and Express, and the current backend CI deploys to cPanel over SSH. These observations do not establish the certificate chain on older phones or resolver behavior on other networks.

The older `whazzonline-backend-hjnr.onrender.com` URL returned 500 for `/buyer/marketplace`. It is not the API URL in the observed deployed bundle. Its instance tier, logs, database and startup configuration were not accessible; a Render cold start is not established as this incident's cause. Do not switch the production frontend to that URL without repairing and independently validating it.

The repository uses NestJS/Express, Prisma's PostgreSQL adapter, a globally shared PrismaService and the adapter's pool. It is not Next.js and does not instantiate a database connection for every request. Startup awaits `$connect()`. There was no evidence supporting a database TLS, remote-access or pooling change, so database configuration was preserved. Local configuration points to localhost:5433, which does not establish the production database location. No production credentials were used, database queries executed, records changed, or infrastructure modified during diagnosis.

## Request architecture and changes

- Catalog: `useMarketplaceCatalog` → public GET `/buyer/marketplace`; product and vendor mapping failures previously shared one generic banner.
- Stories: `WhazzStories` → `sellerRequest` → `sessionFetch`; guests use `/merchants/stories` or `/:merchantId/content`, signed-in users use `/merchants/feed`. The public controller has no JWT guard; the private controller retains its guard.
- Login/registration/interests/comments: `auth.api.ts` → RTK fetchBaseQuery → sessionFetch. Commerce, messaging and profile finance use separate RTK clients with the same transport.
- Direct support, review and attachment calls now use the shared base URL and transport. Media URL construction shares the base as well. The external OpenStreetMap geocoder remains independent. No Axios client, service worker registration, token cookie or user-agent network branch was found. Authentication uses a bearer token; missing or expired tokens do not block the backend's public routes.
- `http.config.ts` adds only the explicit www origin, keeps credentials and methods, reflects requested headers using the existing CORS middleware and caches successful preflights for ten minutes. `main.ts` and HTTP tests share this configuration.
- `HealthController`, registered in `AppModule`, exposes uncached `/health` liveness. It does not claim database readiness; startup still requires database connection.
- `apiUrl.ts`, `config.ts`, `.env.production`, `vite.config.ts`: one normalized base; missing, insecure, credential-bearing or loopback production URL fails the build. Production defaults to the observed canonical API. Local `.env` remains local-only.
- `apiFetch.ts`: 45-second deadline per attempt including response consumption, at most one additional GET/HEAD attempt after network/timeout or 502/503/504, 500ms backoff. Other HTTP errors retain their status. POST/PATCH/PUT/DELETE never replay, including Request inputs. Abort propagates, including during response consumption. Reads failing after response headers are returned surface their body error without an automatic replay. Callers should consume or cancel bodies. A read may take about 90.5 seconds including recovery; writes may take 45 seconds.
- `sessionFetch.ts` retains existing token-specific 401 expiry handling. Connection errors no longer falsely assert that the visitor's internet is the cause; RTK timeout text is translated to a customer message.
- The sign-in screen no longer downloads the entire marketplace as a warmup.
- `public/.htaccess`: SPA fallback, HTML/manifest revalidation, immutable caching only for hashed JS/CSS. No blanket cache disabling. Already-open pages still require refresh to acquire new code.
- Focused HTTP and transport/config/session tests and the frontend deployment regression gate prevent recurrence. `scripts/check-api-connectivity.mjs` produces safe status/header probes without credentials or response bodies.

## Deployment — not performed

1. Deploy the backend changes to **the service currently serving https://api.whazzonline.com**. Current CI packages Nest's `dist`, generated Prisma client and Prisma files for cPanel and touches `tmp/restart.txt`; preserve server environment and existing startup configuration. Build with the repository's Node 24 requirement using `npm ci` then `npm run build`. No database migration, seed, DNS change or database setting change is required for this fix. If Render is actually an upstream service, redeploy that connected service too; verify the public custom domain, not only the Render URL.
2. Before frontend upload, run `node scripts/check-api-connectivity.mjs`. Both origins must receive matching Access-Control-Allow-Origin; login preflight 204, catalog/stories 200, unauthenticated `/auth/me` 401, new `/health` 200. Run from the frontend repo using Node 24. Do not send real passwords in command history.
3. In the frontend use `npm ci` then `npm run build`. `.env.production` selects `https://api.whazzonline.com`; an explicit environment override must also be public HTTPS. CI already supplies that same URL. No frontend secret is needed. Upload **contents** of `dist/` to the website root including hidden `.htaccess`. Merge with any host-managed .htaccess directives instead of discarding them.
4. Upload hashed assets before publishing index.html; retain previous hashed assets through deployment and avoid destructive directory cleaning. The existing FTP workflow uses `dangerous-clean-slate: false`; for manual uploads replace index.html last. A fully atomic release switch is preferable when the host supports it; FTP itself is not atomic.
5. Verify cache headers for `/`, `/vendors`, and `/index.html` (no-cache, must-revalidate), and a new hashed asset (one-year immutable). Verify unknown routes receive the SPA shell while missing JS assets are not used as successful JavaScript. Purge a host/CDN HTML cache once if one exists. No service worker was found to unregister. Refresh already-open tabs once; subsequent navigation should revalidate the entry page.
6. Check both website origins in clean browser sessions: guest catalog/storefront/stories, rejected login, real successful login with a designated test account, expired session, then private actions. Physical Samsung Internet, Android Chrome and iPhone Safari remain required acceptance checks; automation timed out and no physical device was available.

## Remaining evidence required

If an affected device fails on the apex address after deployment, capture its exact URL, browser/version, timestamp, API request URL, status or browser console/network error, and match that timestamp to API access/error logs. No server request points toward DNS/TLS/client blocking; an OPTIONS origin mismatch points toward CORS; an API 5xx requires application/database logs. Check certificate chain and DNS A/AAAA using that device/network. A server/database outage remains possible and cannot be cured by retries.

The confirmed fix is local until deployed and checked through the public API domain. Builds, mocks and local HTTP tests do not prove production repair or physical-device compatibility.
