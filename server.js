import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { parseMints, parsePools } from './public/model.js';
import { example } from './sample.js';

const assets = new Map([
  ['/', ['index.html', 'text/html']],
  ['/styles.css', ['styles.css', 'text/css']],
  ['/app.js', ['app.js', 'text/javascript']],
  ['/model.js', ['model.js', 'text/javascript']],
  ['/geckoterminal.png', ['geckoterminal.png', 'image/png']],
]);

export function makeServer({ env = process.env, request = fetch, now = Date.now } = {}) {
  const mode = env.DATA_MODE ?? 'sample';
  const key = env.COINGECKO_API_KEY?.trim();
  if (!['sample', 'public', 'demo', 'analyst'].includes(mode)) throw new Error('Unknown DATA_MODE');
  if ((mode === 'demo' || mode === 'analyst') && !key) throw new Error('Set COINGECKO_API_KEY server-side');
  const host = mode === 'analyst' ? 'pro-api.coingecko.com' : 'api.coingecko.com';
  const marketHeaders = { accept: 'application/json' };
  if (mode === 'analyst') marketHeaders['x-cg-pro-api-key'] = key;
  if (mode === 'demo') marketHeaders['x-cg-demo-api-key'] = key;
  let cached, nextAttempt = 0, pending;

  async function json(url, options) {
    const response = await request(url, { ...options, redirect: 'error', signal: AbortSignal.timeout(8500) });
    if (!response.ok) throw new Error('Upstream HTTP ' + response.status);
    return response.json();
  }

  async function load() {
    try {
      const market = await json('https://' + host + '/api/v3/onchain/networks/solana/new_pools?page=1&include=base_token,quote_token,dex',
        { headers: marketHeaders });
      const pools = parsePools(market);
      const fetchedAt = new Date(now()).toISOString();
      const mints = [...new Set(pools.map(pool => pool.mint).filter(Boolean))];
      let rpc = mints.length ? 'unavailable' : 'no-mints';
      let metadata = { slot: null, mints: {} };
      if (mints.length) {
        try {
          const payload = await json(env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com', {
            method: 'POST', headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'getMultipleAccounts',
              params: [mints, { encoding: 'jsonParsed', commitment: 'finalized' }] }),
          });
          metadata = parseMints(payload, mints);
          rpc = 'finalized';
        } catch {
          // Market data remains usable when the independent RPC request fails.
        }
      }
      cached = { mode, fetchedAt, rpc, slot: metadata.slot,
        pools: pools.map(pool => ({ ...pool, authorities: metadata.mints[pool.mint] ?? null })) };
      return cached;
    } catch {
      if (cached) return { ...cached, stale: true };
      return { mode, error: true };
    }
  }

  async function snapshot() {
    if (mode === 'sample') return example;
    if (pending) return pending;
    if (now() < nextAttempt) return cachedResponse;
    nextAttempt = now() + 120000;
    pending = load().then(result => {
      cachedResponse = result;
      pending = null;
      return result;
    });
    return pending;
  }

  let cachedResponse;
  return createServer(async (req, res) => {
    const path = req.url?.split('?')[0];
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Content-Security-Policy', "default-src 'self'; style-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'");
    if (req.method !== 'GET') return res.writeHead(405, { allow: 'GET' }).end();
    if (path === '/api/snapshot') {
      const data = await snapshot();
      return res.writeHead(data.error ? 503 : 200, {
        'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store',
      }).end(JSON.stringify(data));
    }
    const asset = assets.get(path);
    if (!asset) return res.writeHead(404).end('Not found');
    const [file, contentType] = asset;
    try {
      const content = await readFile(new URL('./public/' + file, import.meta.url));
      return res.writeHead(200, { 'content-type': contentType.startsWith('text/') ? contentType + '; charset=utf-8' : contentType }).end(content);
    } catch {
      return res.writeHead(500).end('Asset unavailable');
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT || 3030);
  const host = process.env.HOST || '127.0.0.1';
  makeServer().listen(port, host, () => console.log('Pool Lens listening on http://' + host + ':' + port));
}
