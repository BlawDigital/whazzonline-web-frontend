// Read-only probes. No credentials, tokens, response bodies, or database writes.
const base = new URL(process.argv[2] || 'https://api.whazzonline.com');
if (base.protocol !== 'https:') throw new Error('Use an HTTPS API origin.');
for (const origin of ['https://whazzonline.com', 'https://www.whazzonline.com']) {
  for (const path of ['/health', '/buyer/marketplace', '/merchants/stories', '/auth/me', '/auth/login']) {
    const preflight = path === '/auth/login';
    const started = Date.now();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 45_000);
    try {
      const response = await fetch(new URL(path, base), {
        method: preflight ? 'OPTIONS' : 'GET', signal: controller.signal,
        headers: { Origin: origin, ...(preflight ? {
          'Access-Control-Request-Method': 'POST',
          'Access-Control-Request-Headers': 'content-type,authorization,x-invoice-token',
        } : {}) },
      });
      console.log(JSON.stringify({ origin, path, status: response.status,
        milliseconds: Date.now() - started,
        allowOrigin: response.headers.get('access-control-allow-origin'),
        allowCredentials: response.headers.get('access-control-allow-credentials'),
        allowHeaders: response.headers.get('access-control-allow-headers'),
        corsPass: response.headers.get('access-control-allow-origin') === origin,
      }));
      await response.body?.cancel();
    } catch (error) {
      console.log(JSON.stringify({ origin, path, milliseconds: Date.now() - started, error: error.name }));
    } finally { clearTimeout(timer); }
  }
}
