const timestamp = '2026-12-04T14:00:00.000Z';
const rows = [
  ['TIDE', 'Orca', 18400, 121400, 1],
  ['RIVET', 'Meteora', 56200, 106200, 0],
  ['GLINT', 'Raydium', 9200, 64200, 2],
  ['BLOOM', 'Orca', 242000, 278500, 0],
  ['MOSS', 'Raydium', 37800, 150900, 0],
  ['EMBER', 'Meteora', 6200, 9500, 0],
  ['KITE', 'Orca', 87000, 23000, 1],
  ['DUNE', 'Raydium', 112000, 16600, 0],
  ['LUMEN', 'Meteora', 326000, 540000, 0],
  ['FERN', 'Orca', 12800, 46000, 2],
  ['COVE', 'Raydium', 458000, 103000, 0],
  ['LOAM', 'Meteora', 2630, 2100, 0],
  ['NIMBUS', 'Orca', 76000, 360000, 2],
  ['CURRENT', 'Raydium', null, 18400, null],
  ['WREN', 'Meteora', 47000, 17000, 0],
  ['SPINDLE', 'Orca', 176000, 67000, 1],
];

export const example = {
  mode: 'sample', fetchedAt: timestamp, rpc: 'simulated', slot: null,
  pools: rows.map(([symbol, dex, reserve, h1, authorities], index) => ({
    id: 'sample-' + index, name: symbol + ' / SOL', dex, mint: null,
    createdAt: new Date(Date.parse(timestamp) - (90 + 78 * index) * 60000).toISOString(),
    reserve, volume: { h1, h6: h1 * (2.5 + index % 4), h24: h1 * (3.25 + index % 6) },
    authorities: authorities === null ? null : {
      mintAuthority: authorities === 1 ? 'Simulated permission' : null,
      freezeAuthority: authorities === 2 ? 'Simulated permission' : null,
    },
  })),
};
