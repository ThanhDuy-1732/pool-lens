# Pool Lens

Pool Lens helps Solana newsletter writers and on-chain researchers decide which newly indexed DEX pools deserve a closer look. Compare trading volume against pool reserves, flag high-turnover pools below an editorial liquidity threshold, and inspect each base mint’s on-chain permissions with a link to the underlying evidence.

Built for the Long Tail CoinGecko × Superteam hackathon, 5 December 2026. Track **Analytics, Data & Media**.

## Quick start

Use Node.js 22.9 or later. The app has no package dependencies.

```sh
npm test
npm start
```

Open [http://127.0.0.1:3030](http://127.0.0.1:3030). The offline sample labels its fictional pools, figures and mint checks throughout. Choose a volume window, change the threshold, then click a plotted pool or select a row in the watchlist. The watchlist works with a keyboard and keeps pools with missing metrics.

To run against the live public endpoint without configuring a key:

```sh
DATA_MODE=public npm start
```

Public mode uses the Demo API hostname without a key. Availability is best-effort. It served the live capture below and later returned HTTP 401 during a recheck. Use an authorized key for judging. For supported authenticated access, copy `.env.example` to `.env` and set `DATA_MODE=analyst` for the complimentary hackathon key or `DATA_MODE=demo` for a CoinGecko Demo API key. Set `COINGECKO_API_KEY` locally or in your deployment’s server-side secret store. The browser receives only the normalized snapshot. Keep overage billing disabled and use only an authorized Solana RPC endpoint. The default is Solana’s public mainnet endpoint.

```sh
cp .env.example .env
npm start
```

For a hosted Node process, set `HOST=0.0.0.0` and use the host’s `PORT` and secret settings. Start with `npm start` and use `/` for the app. Deploy with your own authorized credentials or use the labeled sample mode as an offline walkthrough. A judge can reproduce the live mode locally with the same instructions.

## How CoinGecko API is used

[New Pools by Network](https://docs.coingecko.com/reference/latest-pools-network) supplies up to 20 newly indexed Solana pools from page 1. Pool reserves, volume windows, creation time, DEX names and base-token references all come from CoinGecko. The API is the input to the cohort, chart, watchlist ranking and pool-level observations. The app displays linked CoinGecko/GeckoTerminal attribution beside the figures. The GeckoTerminal mark comes from the [official brand kit](https://brand.coingecko.com/resources/brand-kit).

Requests are shared across visitors on one server for two minutes, including after failures. Each refresh of the upstream snapshot uses at most one CoinGecko request and one batched Solana request. The app shows the last successful market snapshot with a stale label during an outage, or an error if it has no snapshot. The Refresh button reloads through the cache.

## How Solana is used

The server deduplicates the base mints from the market response and reads their finalized account state with [Solana getMultipleAccounts](https://solana.com/developers/docs/rpc/http/getmultipleaccounts). It checks the account owner and parsed mint type for SPL Token and Token-2022 before displaying mint and freeze authority. The evidence panel shows the RPC slot and links to the mint in Solana Explorer. The connection reads chain state. It requires no wallet, signature, transfer or transaction fee.

## Method

Turnover equals reported USD volume in the selected 1-, 6- or 24-hour window divided by current USD reserves. A pool enters the high-turnover count when known reserves are strictly below the selected threshold and turnover is at least 2×. Missing or negative reserves are treated as unavailable. Zero reserves stay visible and have no turnover. Volume can be zero. The chart shows pools with both reported values and uses log(1 + USD) axes. Market fetch time and finalized Solana slot describe two separate observations. The latest-pool page is a snapshot, so very young pools may have traded for only part of the window.

Turnover helps readers decide what to investigate. It does not establish organic demand, slippage, LP locks, token safety or manipulation. The authority check covers the two stated permissions on the base mint, including for Token-2022. Other extensions, the quote mint and holder concentration are outside its coverage.

## Screenshots

![Sample dashboard with liquidity zone](docs/01-dashboard.png)

![Sample pool selected from the watchlist](docs/02-pool-evidence.png)

![Live public API snapshot with finalized RPC evidence](docs/03-live.png)

## Verification

The test suite checks missing and invalid data, authority parsing, turnover, sample isolation, server-side headers, concurrent cache behavior, unavailable RPC, stale data and a cold-cache outage. The first live public check returned 20 pools at 16:44 UTC on 5 December. All 20 base mints were decoded at Solana finalized slot 477,849,014. Two pools lacked reported liquidity. A later public request returned HTTP 401 and Chrome showed the unavailable state. The authenticated Analyst check on 6 December (Vietnam time) returned 20 pools with reported liquidity and decoded all 20 base mints at finalized Solana slot 477,853,381.

AI assistance was used for design, implementation, testing and production of the narrated walkthrough.
