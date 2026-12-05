import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parsePools, parseMints, summarize, turnover } from '../public/model.js';

const address = 'So11111111111111111111111111111111111111112';
const mintId = 'solana_' + address;

test('market parser uses base address, keeps zero, and rejects missing or negative reserves', () => {
  const payload = { data: [null, 0, -12, '90'].map(reserve => ({
    attributes: { address, name: 'Example', reserve_in_usd: reserve, volume_usd: { h1: '0' } },
    relationships: { base_token: { data: { id: mintId } } },
  })) };
  const pools = parsePools(payload);
  assert.deepEqual(pools.map(p => [p.mint, p.reserve, p.volume.h1]), [
    [address, null, 0], [address, 0, 0], [address, null, 0], [address, 90, 0],
  ]);
  assert.throws(() => parsePools({}));
});

test('authority checks retain unavailable and require the correct account type and token program', () => {
  const mint = { owner: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA', data: {
    parsed: { type: 'mint', info: { isInitialized: true, mintAuthority: address, freezeAuthority: null } },
  } };
  const result = parseMints({ result: { context: { slot: 42 }, value: [mint, null, { ...mint, owner: 'other' }] } }, ['a', 'b', 'c']);
  assert.equal(result.slot, 42);
  assert.deepEqual(result.mints.a, { mintAuthority: address, freezeAuthority: null });
  assert.equal(result.mints.b, undefined);
  assert.equal(result.mints.c, undefined);
  assert.throws(() => parseMints({ error: { code: 429 } }, ['a']));
});

test('turnover requires positive reserves and summary preserves unknown coverage', () => {
  const make = (reserve, h1) => ({ reserve, volume: { h1 } });
  const pools = [make(null, 100), make(0, 100), make(10, 100), make(50, 0), make(50, null)];
  assert.deepEqual(pools.map(p => turnover(p, 'h1')), [null, null, 10, 0, null]);
  assert.deepEqual(summarize(pools, 'h1', 50), { count: 5, thin: 2, unknown: 1, busyThin: 1 });
});
