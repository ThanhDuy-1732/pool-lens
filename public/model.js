export const addressPattern = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
export const windows = { h1: '1h', h6: '6h', h24: '24h' };
const tokenPrograms = new Set([
  'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
  'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb',
]);

function nonnegative(value) {
  if (typeof value !== 'number' && (typeof value !== 'string' || !value.trim())) return null;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : null;
}

export function parsePools(payload) {
  if (!Array.isArray(payload?.data)) throw new Error('Invalid market response');
  const included = new Map((payload.included ?? []).map(item => [item.id, item.attributes]));
  return payload.data.slice(0, 20).flatMap(item => {
    const info = item?.attributes;
    if (!addressPattern.test(info?.address ?? '')) return [];
    const base = item.relationships?.base_token?.data?.id;
    const mint = typeof base === 'string' && base.startsWith('solana_') ? base.slice(7) : '';
    const dex = item.relationships?.dex?.data?.id;
    return [{
      id: info.address,
      name: typeof info.name === 'string' ? info.name.slice(0, 90) : 'Unnamed pool',
      dex: String(included.get(dex)?.name ?? dex ?? 'Unknown DEX').slice(0, 60),
      mint: addressPattern.test(mint) ? mint : null,
      createdAt: Number.isFinite(Date.parse(info.pool_created_at)) ? info.pool_created_at : null,
      reserve: nonnegative(info.reserve_in_usd),
      volume: Object.fromEntries(Object.keys(windows).map(w => [w, nonnegative(info.volume_usd?.[w])])),
    }];
  });
}

export function parseMints(payload, mints) {
  const { context, value } = payload?.result ?? {};
  if (!Number.isSafeInteger(context?.slot) || !Array.isArray(value) || value.length !== mints.length) {
    throw new Error('Invalid Solana RPC response');
  }
  const isAuthority = value => value === null || (typeof value === 'string' && addressPattern.test(value));
  return {
    slot: context.slot,
    mints: Object.fromEntries(mints.flatMap((address, index) => {
      const account = value[index];
      const parsed = account?.data?.parsed;
      const info = parsed?.info;
      if (!tokenPrograms.has(account?.owner) || parsed?.type !== 'mint' || info?.isInitialized !== true ||
          !isAuthority(info.mintAuthority) || !isAuthority(info.freezeAuthority)) return [];
      return [[address, { mintAuthority: info.mintAuthority, freezeAuthority: info.freezeAuthority }]];
    })),
  };
}

export function turnover(pool, window) {
  if (!(pool.reserve > 0) || pool.volume[window] === null) return null;
  const ratio = pool.volume[window] / pool.reserve;
  return Number.isFinite(ratio) ? ratio : null;
}

export function summarize(pools, window, floor) {
  const thin = pools.filter(pool => pool.reserve !== null && pool.reserve < floor);
  return {
    count: pools.length,
    thin: thin.length,
    unknown: pools.filter(pool => pool.reserve === null).length,
    busyThin: thin.filter(pool => turnover(pool, window) >= 2).length,
  };
}
