const cfg = require('../../config/env');

function routeUrl(base, from, to) {
  return `${base}/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson&steps=true`;
}

async function fetchWithTimeout(fetchImpl, url, ms) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms);
  try {
    return await fetchImpl(url, { signal: ctl.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchRoute(from, to, {
  fetchImpl = fetch,
  backendUrl = cfg.osrm.backendUrl,
  publicUrl = cfg.osrm.publicUrl,
} = {}) {
  const attempts = [];
  if (backendUrl) attempts.push({ source: 'backend', base: backendUrl, timeout: 2500 });
  if (publicUrl) attempts.push({ source: 'public', base: publicUrl, timeout: 6000 });

  for (const attempt of attempts) {
    try {
      const res = await fetchWithTimeout(fetchImpl, routeUrl(attempt.base, from, to), attempt.timeout);
      if (!res.ok) continue;
      const body = await res.json();
      if (body && body.code === 'Ok' && Array.isArray(body.routes) && body.routes.length) {
        return { ...body, source: attempt.source };
      }
    } catch {
      // try the next provider
    }
  }
  return null;
}

module.exports = { routeUrl, fetchRoute };
