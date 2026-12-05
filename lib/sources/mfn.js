// MFN (Modular Finance): läser de publika HTML-listorna på mfn.se för svenska bolag.
//
// mfn.se/robots.txt förbjuder automatisk hämtning av sajtens JSON-, RSS- och Atom-flöden,
// men inte HTML-listorna. Därför används bara HTML här, med några få anrop per körning.
// Den långsiktiga lösningen är MFN:s officiella Feed API med WebSub, som kräver avtal.

import { decodeEntities } from '../text.js';
import { stockholmToIso } from '../time.js';

const BASE_URL = 'https://www.mfn.se';

// "se" begränsar listan till svenska bolag. Fritextsökningen matchar bara ordbörjan,
// så varje sammansatt ord behöver en egen sökning.
export const MFN_LIST_PATHS = [
  '/all/s/se?tag=sub:ca:shares:issuance',
  '/all/s/se?tag=sub:ca:prospectus',
  '/all/s/se?query=nyemission',
  '/all/s/se?query=företrädesemission',
  '/all/s/se?query=riktad',
  '/all/s/se?query=emission',
  '/all/s/se?query=units',
  '/all/s/se?query=notering',
  '/all/s/se?query=teckningsoption',
];

const ITEM_PATTERN = /class="short-item[^"]*" id="([^"]+)"[\s\S]*?compressed-date">([^<]+)<[\s\S]*?compressed-time">([^<]+)<[\s\S]*?author-link[^>]*>([^<]+)<[\s\S]*?item-link" href="([^"]+)" title="([^"]*)"/g;

export function parseMfnList(html) {
  const items = [];
  for (const match of String(html ?? '').matchAll(ITEM_PATTERN)) {
    const [, id, date, time, company, href, title] = match;
    items.push({
      source: 'mfn',
      externalId: `mfn:${id}`,
      url: new URL(href, BASE_URL).toString(),
      company: decodeEntities(company).trim(),
      title: decodeEntities(title).trim(),
      publishedAt: stockholmToIso(date.trim(), time.trim()),
    });
  }
  return items;
}

function listUrl(path) {
  const [pathname, query = ''] = path.split('?');
  const params = new URLSearchParams(query);
  return `${BASE_URL}${pathname}?${params.toString()}`;
}

export async function fetchMfnCandidates({ fetchImpl = fetch, paths = MFN_LIST_PATHS, timeoutMs = 20000, userAgent } = {}) {
  const results = await Promise.allSettled(
    paths.map(async (path) => {
      const response = await fetchImpl(listUrl(path), {
        headers: { 'User-Agent': userAgent },
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (!response.ok) throw new Error(`MFN ${path}: HTTP ${response.status}`);
      return parseMfnList(await response.text());
    }),
  );
  return {
    items: results.flatMap((result) => (result.status === 'fulfilled' ? result.value : [])),
    errors: results.flatMap((result) => (result.status === 'rejected' ? [String(result.reason?.message ?? result.reason)] : [])),
  };
}
