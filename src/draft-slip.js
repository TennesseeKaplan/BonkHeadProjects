export const demoBooks = ['DraftKings', 'FanDuel'];

const fixtures = [
  ['Chiefs vs. Raiders', 'Chiefs', ['chiefs', 'kc', 'kansas city chiefs'], -3.5, 44.5],
  ['Bills vs. Jets', 'Bills', ['bills', 'buf', 'buffalo bills'], -6.5, 42.5],
  ['Ravens vs. Bengals', 'Ravens', ['ravens', 'bal', 'baltimore ravens'], -2.5, 48.5],
  ['Eagles vs. Giants', 'Eagles', ['eagles', 'phi', 'philadelphia eagles'], -7.5, 41.5],
  ['Cowboys vs. Commanders', 'Cowboys', ['cowboys', 'dal', 'dallas cowboys'], 2.5, 45.5],
];

const markets = fixtures.flatMap(([event, team, aliases, spread, total], index) => [
  { type: 'moneyline', line: null, label: team + ' moneyline' },
  { type: 'spread', line: spread, label: team + ' ' + (spread > 0 ? '+' : '') + spread },
  { type: 'over', line: total, label: 'Game total over ' + total },
  { type: 'under', line: total, label: 'Game total under ' + total },
].map((market) => ({ ...market, id: `demo-${index + 1}-${market.type}`, event, aliases })));

const marketsById = new Map(markets.map((market) => [market.id, market]));

export function suggestMarkets(input) {
  const text = input.trim().toLowerCase().replace(/[−–]/g, '-').replace(/\s+/g, ' ');
  const match = text.match(/^([a-z ]+?)\s+(ml|moneyline|[+-]\d+(?:\.\d+)?|(?:over|under|o|u)(?:\s*\d+(?:\.\d+)?)?)$/);
  if (!match) return [];
  const [, team, notation] = match;
  let type = 'spread';
  let line = Number(notation);
  if (notation === 'ml' || notation === 'moneyline') {
    type = 'moneyline';
    line = null;
  } else if (/^[ou]/.test(notation)) {
    type = notation.startsWith('o') ? 'over' : 'under';
    const number = notation.match(/\d+(?:\.\d+)?$/);
    line = number ? Number(number[0]) : null;
  }
  return markets.filter((market) => market.aliases.includes(team) && market.type === type)
    .map((market) => ({ market, exact: market.line === line }));
}

export function createDraftLink(pageUrl, book, ids) {
  if (!demoBooks.includes(book) || ids.length !== fixtures.length ||
      new Set(ids).size !== ids.length || ids.some((id) => !marketsById.has(id))) {
    throw new Error('Confirm five distinct sample selections.');
  }
  const url = new URL(pageUrl);
  url.hash = new URLSearchParams({ 'demo-slip': book, legs: ids.join(',') }).toString();
  return url.href;
}

export function readDraft(hash) {
  const params = new URLSearchParams(hash.slice(1));
  if (!params.has('demo-slip')) return null;
  const book = params.get('demo-slip');
  const ids = params.get('legs')?.split(',') ?? [];
  if (!demoBooks.includes(book) || ids.length !== fixtures.length ||
      new Set(ids).size !== ids.length || ids.some((id) => !marketsById.has(id))) {
    return { invalid: true };
  }
  return { book, legs: ids.map((id) => marketsById.get(id)) };
}
