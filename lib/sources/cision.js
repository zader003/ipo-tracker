// Cision News: läser det öppna RSS-flödet i stället för att skrapa HTML.
// news.cision.com/robots.txt har inga förbud. Villkor för kommersiell återanvändning
// av innehållet är inte publicerade och bör stämmas av med Cision.

import { decodeEntities, htmlToText } from '../text.js';

const RSS_URL = 'https://news.cision.com/se/ListItems';

export const CISION_QUERIES = [
  'nyemission',
  'företrädesemission',
  'riktad emission',
  'emission',
  'units',
  'notering',
  'teckningsoptioner',
];

function tag(item, name) {
  const match = item.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`));
  if (!match) return '';
  return match[1].replace(/^<!\[CDATA\[([\s\S]*)\]\]>$/, '$1').trim();
}

// "/se/greenmerc-ab--publ-/r/..." -> "Greenmerc Ab (publ)". Ersätts senare av namnet på sidan.
function companyFromLink(link) {
  const slug = link.match(/news\.cision\.com\/[a-z]{2}\/([^/]+)\/r\//)?.[1];
  if (!slug) return null;
  const publ = /--publ-$/.test(slug);
  const name = slug
    .replace(/--publ-$/, '')
    .split('-')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
  return publ ? `${name} (publ)` : name;
}

export function parseCisionRss(xml) {
  const items = [];
  for (const [, item] of String(xml ?? '').matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const link = decodeEntities(tag(item, 'link'));
    const guid = tag(item, 'guid');
    const published = new Date(tag(item, 'pubDate'));
    if (!link) continue;
    items.push({
      source: 'cision',
      externalId: `cision:${guid || link}`,
      url: link,
      company: companyFromLink(link),
      title: decodeEntities(tag(item, 'title')),
      preamble: htmlToText(tag(item, 'description')),
      publishedAt: Number.isNaN(published.getTime()) ? null : published.toISOString(),
    });
  }
  return items;
}

export async function fetchCisionCandidates({ fetchImpl = fetch, queries = CISION_QUERIES, pageSize = 50, timeoutMs = 30000, userAgent } = {}) {
  const results = await Promise.allSettled(
    queries.map(async (query) => {
      const params = new URLSearchParams({ format: 'rss', pageSize: String(pageSize), q: query });
      const response = await fetchImpl(`${RSS_URL}?${params}`, {
        headers: { 'User-Agent': userAgent },
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (!response.ok) throw new Error(`Cision "${query}": HTTP ${response.status}`);
      return parseCisionRss(await response.text());
    }),
  );
  return {
    items: results.flatMap((result) => (result.status === 'fulfilled' ? result.value : [])),
    errors: results.flatMap((result) => (result.status === 'rejected' ? [String(result.reason?.message ?? result.reason)] : [])),
  };
}

// Bolagsnamnet står i brödsmulan på Cisions sida för pressmeddelandet.
export function companyFromCisionPage(html) {
  const match = String(html ?? '').match(/class="breadcrumb-text" title="([^"]+)"/);
  return match ? decodeEntities(match[1]).trim() : null;
}
