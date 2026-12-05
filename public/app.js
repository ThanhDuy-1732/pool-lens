import { summarize, turnover, windows } from './model.js';

const $ = id => document.getElementById(id);
const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 });
const compact = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 });
const stamp = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' });
const ratio = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
const canvas = $('plot');
const ctx = canvas.getContext('2d');
let snapshot, selected, points = [];

const money = value => value == null ? '—' : usd.format(value);
const multiple = value => value == null ? '—' : ratio.format(value) + '×';
const time = value => value ? stamp.format(new Date(value)) + ' UTC' : 'Time unavailable';
const windowKey = () => document.querySelector('input[name=window]:checked').value;
const floor = () => Number($('floor').value);
function geckoTerminal() {
  const anchor = link('GeckoTerminal', 'https://www.geckoterminal.com/');
  anchor.className = 'gecko';
  const logo = element('img');
  logo.src = '/geckoterminal.png';
  logo.alt = '';
  logo.width = logo.height = 15;
  anchor.prepend(logo);
  return anchor;
}

const marketSource = () => snapshot.mode === 'sample'
  ? ['Fictional example data']
  : ['On-chain data powered by ', link('Coingecko API', 'https://www.coingecko.com/en/api/'), ' / ', geckoTerminal()];

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function link(label, url) {
  const anchor = element('a', label);
  anchor.href = url;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  return anchor;
}

function ordered() {
  const kind = $('sort').value;
  const w = windowKey();
  const value = pool => ({
    turnover: turnover(pool, w), reserve: pool.reserve, volume: pool.volume[w],
    recent: pool.createdAt ? Date.parse(pool.createdAt) : null,
  })[kind] ?? -Infinity;
  return [...snapshot.pools].sort((a, b) => value(b) - value(a));
}

function detail(pool, w) {
  const target = $('detail');
  target.replaceChildren();
  $('evidence-title').textContent = pool?.name ?? 'Pool evidence';
  $('pair-meta').textContent = pool ? pool.dex + ' · Created ' + time(pool.createdAt) : '';
  $('detail-source').replaceChildren();
  if (!pool) return;
  const value = turnover(pool, w);
  let observation = 'Turnover unavailable for this window.';
  if (value !== null) {
    const context = pool.reserve < floor() ? 'below the liquidity threshold' : 'at or above the liquidity threshold';
    observation = 'Traded ' + multiple(value) + ' its current reserves in ' + windows[w] + '. Reserves are ' + context + '.';
  }
  target.append(element('p', observation, 'observation'));
  const list = element('dl');
  const fields = [
    ['Liquidity', money(pool.reserve)],
    [windows[w] + ' volume', money(pool.volume[w])],
    ['Base mint authority', pool.authorities ? (pool.authorities.mintAuthority ? 'Retained' : 'None') : 'Unavailable'],
    ['Base freeze authority', pool.authorities ? (pool.authorities.freezeAuthority ? 'Retained' : 'None') : 'Unavailable'],
  ];
  for (const [label, value] of fields) {
    const item = element('div');
    item.append(element('dt', label), element('dd', value, value === 'Retained' ? 'retained' : ''));
    list.append(item);
  }
  target.append(list);
  if (snapshot.mode !== 'sample') {
    const links = element('div', undefined, 'links');
    links.append(link('Pool on GeckoTerminal ↗', 'https://www.geckoterminal.com/solana/pools/' + encodeURIComponent(pool.id)));
    if (pool.mint) links.append(link('Mint on Solana Explorer ↗', 'https://explorer.solana.com/address/' + encodeURIComponent(pool.mint)));
    target.append(links);
  }
  $('detail-source').append(...marketSource(), element('br'));
  if (snapshot.mode === 'sample') $('detail-source').append('Simulated mint permissions');
  else if (snapshot.rpc === 'finalized') $('detail-source').append(link('Solana RPC', 'https://solana.com/docs/rpc/http/getmultipleaccounts'), ' · finalized slot ' + snapshot.slot.toLocaleString('en-US'));
  else $('detail-source').append(snapshot.rpc === 'unavailable' ? 'Solana RPC unavailable for this snapshot' : 'No valid base mints in this snapshot');
}

function table(pools, w) {
  $('volume-head').textContent = windows[w] + ' volume';
  const rows = pools.map(pool => {
    const active = selected === pool.id;
    const row = element('tr', undefined, active ? 'selected' : '');
    const pick = element('button', pool.name);
    pick.type = 'button';
    pick.setAttribute('aria-pressed', String(active));
    pick.dataset.pool = pool.id;
    pick.addEventListener('click', () => choose(pool.id, true));
    const pair = element('td');
    pair.append(pick, element('small', pool.dex));
    const flags = pool.authorities
      ? [pool.authorities.mintAuthority, pool.authorities.freezeAuthority].map(v => v ? 'Retained' : 'None').join(' / ')
      : 'Unavailable';
    row.append(pair, element('td', money(pool.reserve)), element('td', money(pool.volume[w])),
      element('td', multiple(turnover(pool, w))), element('td', flags));
    return row;
  });
  if (!rows.length) {
    const row = element('tr');
    const cell = element('td', 'No recent pools returned by the source.');
    cell.colSpan = 5;
    row.append(cell);
    rows.push(row);
  }
  $('rows').replaceChildren(...rows);
}

function draw() {
  if (!snapshot || $('dashboard').hidden) return;
  const w = windowKey();
  const dotPools = snapshot.pools.filter(p => p.reserve !== null && p.volume[w] !== null);
  $('coverage').textContent = dotPools.length + ' of ' + snapshot.pools.length + ' pools plotted · log scale';
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (width < 150) return;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.scale(dpr, dpr);
  ctx.font = '12px system-ui';
  ctx.textBaseline = 'middle';
  const left = 65, right = width - 19, top = 15, bottom = height - 50;
  const log = Math.log10;
  const maxX = Math.ceil(log(1 + Math.max(10000, floor(), ...dotPools.map(p => p.reserve))));
  const maxY = Math.ceil(log(1 + Math.max(1000, ...dotPools.map(p => p.volume[w]))));
  const x = value => left + (right - left) * log(1 + value) / maxX;
  const y = value => bottom - (bottom - top) * log(1 + value) / maxY;
  ctx.fillStyle = '#fbedd9';
  ctx.fillRect(left, top, x(floor()) - left, bottom - top);
  ctx.strokeStyle = '#e1e9f2';
  ctx.fillStyle = '#456079';
  const axis = (domain, pixels) => {
    const step = Math.ceil(domain / Math.max(2, Math.floor(pixels / 53)));
    return [...new Set([0, ...Array.from({ length: Math.floor((domain - 1) / step) }, (_, i) => (i + 1) * step), domain])];
  };
  for (const tick of axis(maxX, right - left)) {
    const pos = x(10 ** tick - 1);
    ctx.beginPath(); ctx.moveTo(pos, top); ctx.lineTo(pos, bottom); ctx.stroke();
    ctx.textAlign = tick === maxX ? 'right' : 'center';
    ctx.fillText(compact.format(tick === 0 ? 0 : 10 ** tick), pos, bottom + 14);
  }
  for (const tick of axis(maxY, bottom - top)) {
    const pos = y(10 ** tick - 1);
    ctx.beginPath(); ctx.moveTo(left, pos); ctx.lineTo(right, pos); ctx.stroke();
    ctx.textAlign = 'right';
    ctx.fillText(compact.format(tick === 0 ? 0 : 10 ** tick), left - 7, pos);
  }
  ctx.textAlign = 'center';
  ctx.fillText('Pool liquidity (USD)', (left + right) / 2, height - 10);
  ctx.save(); ctx.translate(13, (top + bottom) / 2); ctx.rotate(-Math.PI / 2);
  ctx.fillText(windows[w] + ' trading volume (USD)', 0, 0);
  ctx.restore();
  ctx.strokeStyle = '#a76a30'; ctx.setLineDash([4, 4]);
  ctx.beginPath(); ctx.moveTo(x(floor()), top); ctx.lineTo(x(floor()), bottom); ctx.stroke();
  ctx.setLineDash([]);
  points = dotPools.map(pool => ({ pool, x: x(pool.reserve), y: y(pool.volume[w]) }));
  points.sort((a, b) => Number(a.pool.id === selected) - Number(b.pool.id === selected));
  for (const point of points) {
    const active = point.pool.id === selected;
    ctx.fillStyle = point.pool.reserve < floor() ? '#a75b20' : '#0b7d72';
    ctx.strokeStyle = active ? '#172741' : '#fff';
    ctx.lineWidth = active ? 2.5 : 1;
    ctx.beginPath(); ctx.arc(point.x, point.y, active ? 7 : 4.5, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
  }
  if (!points.length) {
    ctx.fillStyle = '#456079'; ctx.textAlign = 'center';
    ctx.fillText('No pools with both metrics in this window', (left + right) / 2, (top + bottom) / 2);
  }
}

function render() {
  const w = windowKey();
  const pools = ordered();
  if (!pools.some(pool => pool.id === selected)) selected = pools[0]?.id;
  const stats = summarize(pools, w, floor());
  $('count').textContent = stats.count;
  $('thin').textContent = stats.thin;
  $('thin-note').textContent = stats.unknown + ' with liquidity unavailable';
  $('busy').textContent = stats.busyThin;
  for (const source of document.querySelectorAll('.market-source')) source.replaceChildren(...marketSource());
  table(pools, w);
  detail(pools.find(pool => pool.id === selected), w);
  draw();
}

function choose(id, restoreFocus) {
  selected = id;
  render();
  if (restoreFocus) [...$('rows').querySelectorAll('button')].find(button => button.dataset.pool === id)?.focus();
}

canvas.addEventListener('click', event => {
  const nearest = points.map(point => ({ point, distance: Math.hypot(point.x - event.offsetX, point.y - event.offsetY) }))
    .sort((a, b) => a.distance - b.distance)[0];
  if (nearest?.distance <= 13) choose(nearest.point.pool.id, false);
});
new ResizeObserver(draw).observe(canvas);

async function refresh() {
  const button = $('refresh');
  const message = $('message');
  button.disabled = true;
  try {
    const response = await fetch('/api/snapshot');
    const data = await response.json();
    if (!response.ok) throw new Error('Market feed unavailable');
    snapshot = data;
    $('mode').textContent = { sample: 'Sample data', public: 'Live · public API', demo: 'Live · Demo API', analyst: 'Live · Analyst API' }[data.mode];
    $('mode').className = data.mode === 'sample' ? 'badge sample' : 'badge';
    $('stamp').textContent = (data.mode === 'sample' ? 'Scenario ' : 'Fetched ') + time(data.fetchedAt);
    message.textContent = data.mode === 'sample'
      ? 'Sample mode · Fictional pools, figures and mint permissions for demonstration.'
      : data.stale ? 'Market feed unavailable. Showing the last successful snapshot.' : '';
    message.hidden = !message.textContent;
    $('dashboard').hidden = false;
    render();
  } catch {
    $('mode').textContent = snapshot ? 'Refresh unavailable' : 'Feed unavailable';
    message.textContent = snapshot
      ? 'Refresh failed. The previous snapshot remains visible.'
      : 'Could not load market data. Refresh to try again. For an offline walkthrough, start the server in sample mode.';
    message.hidden = false;
  } finally {
    button.disabled = false;
  }
}
for (const control of document.querySelectorAll('input[name=window], #floor, #sort')) {
  control.addEventListener('change', render);
}
$('refresh').addEventListener('click', refresh);
refresh();
