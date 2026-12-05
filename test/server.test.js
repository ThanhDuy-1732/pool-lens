import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { makeServer } from '../server.js';

const address = 'So11111111111111111111111111111111111111112';
const market = { data: [{
  attributes: { address, name: 'Fixture / SOL', reserve_in_usd: '20', volume_usd: { h1: '40' } },
  relationships: { base_token: { data: { id: 'solana_' + address } } },
}] };

async function listen(t, options) {
  const server = makeServer(options).listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  return 'http://127.0.0.1:' + server.address().port;
}

test('offline sample and allowlisted static files are accessible without an upstream', async t => {
  const base = await listen(t, { env: {}, request: () => assert.fail('Sample made a network call') });
  const data = await fetch(base + '/api/snapshot').then(r => r.json());
  assert.equal(data.mode, 'sample');
  assert.ok(data.pools.length);
  assert.equal((await fetch(base + '/')).status, 200);
  assert.equal((await fetch(base + '/.env')).status, 404);
  assert.equal((await fetch(base + '/api/snapshot', { method: 'POST' })).status, 405);
});

test('Analyst header stays upstream, concurrent requests share work and stale results stay labeled', async t => {
  let now = 1, calls = 0, shouldFail = false;
  const base = await listen(t, {
    env: { DATA_MODE: 'analyst', COINGECKO_API_KEY: 'test-value' }, now: () => now,
    request: async (url, options) => {
      calls++;
      if (url.startsWith('https://pro-api.coingecko.com/')) {
        assert.equal(options.headers['x-cg-pro-api-key'], 'test-value');
        return Response.json(market, { status: shouldFail ? 429 : 200 });
      }
      assert.equal(url, 'https://api.mainnet-beta.solana.com');
      assert.equal(options.headers['x-cg-pro-api-key'], undefined);
      assert.deepEqual(JSON.parse(options.body).params[0], [address]);
      return Response.json({ error: { code: 429 } });
    },
  });
  const get = () => fetch(base + '/api/snapshot').then(r => r.json());
  const [a, b] = await Promise.all([get(), get()]);
  assert.deepEqual(a, b);
  assert.equal(a.pools[0].authorities, null);
  assert.equal(a.rpc, 'unavailable');
  assert.equal(JSON.stringify(a).includes('test-value'), false);
  assert.equal(calls, 2);
  await get();
  assert.equal(calls, 2);
  now += 120001;
  shouldFail = true;
  assert.equal((await get()).stale, true);
  assert.equal((await get()).fetchedAt, a.fetchedAt);
  assert.equal(calls, 3);
});

test('market outage with an empty cache cannot masquerade as live or sample data', async t => {
  const base = await listen(t, { env: { DATA_MODE: 'public' }, request: () => Response.json({}, { status: 429 }) });
  const response = await fetch(base + '/api/snapshot');
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { mode: 'public', error: true });
});
