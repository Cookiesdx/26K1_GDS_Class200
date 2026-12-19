const { test } = require('node:test');
const assert = require('node:assert/strict');
const { fetchRoute, routeUrl } = require('../src/modules/routing/service');

const from = { lat: 21.0285, lng: 105.8523 };
const to = { lat: 21.0245, lng: 105.8412 };
const okBody = { code: 'Ok', routes: [{ distance: 1000, duration: 600, geometry: {}, legs: [{ steps: [] }] }] };

const response = (body, ok = true) => ({ ok, json: async () => body });

test('uses the backend provider when it succeeds', async () => {
  const calls = [];
  const fetchImpl = async (url) => { calls.push(url); return response(okBody); };
  const r = await fetchRoute(from, to, { fetchImpl, backendUrl: 'http://osrm:5000', publicUrl: 'https://public' });
  assert.equal(r.source, 'backend');
  assert.equal(calls.length, 1);
  assert.equal(calls[0], routeUrl('http://osrm:5000', from, to));
});

test('falls back to public when the backend throws', async () => {
  const calls = [];
  const fetchImpl = async (url) => {
    calls.push(url);
    if (url.startsWith('http://osrm')) throw new Error('down');
    return response(okBody);
  };
  const r = await fetchRoute(from, to, { fetchImpl, backendUrl: 'http://osrm:5000', publicUrl: 'https://public' });
  assert.equal(r.source, 'public');
  assert.equal(calls.length, 2);
});

test('falls back to public when the backend returns non-Ok', async () => {
  const fetchImpl = async (url) => (
    url.startsWith('http://osrm') ? response({ code: 'NoRoute', routes: [] }) : response(okBody)
  );
  const r = await fetchRoute(from, to, { fetchImpl, backendUrl: 'http://osrm:5000', publicUrl: 'https://public' });
  assert.equal(r.source, 'public');
});

test('returns null when every provider fails', async () => {
  const fetchImpl = async () => { throw new Error('down'); };
  const r = await fetchRoute(from, to, { fetchImpl, backendUrl: 'http://osrm:5000', publicUrl: 'https://public' });
  assert.equal(r, null);
});

test('uses public directly when no backend URL is configured', async () => {
  const calls = [];
  const fetchImpl = async (url) => { calls.push(url); return response(okBody); };
  const r = await fetchRoute(from, to, { fetchImpl, backendUrl: '', publicUrl: 'https://public' });
  assert.equal(r.source, 'public');
  assert.equal(calls.length, 1);
});
