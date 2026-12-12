// Hela flödet: hitta pressmeddelanden om emissioner, läs hela texten, läs ut villkoren,
// räkna fram mått och spara en rad per pressmeddelande.

import { classifyTitle, isMarketplacePublisher, isThirdPartyPublisher, issueTypeLabel } from './classify.js';
import { computeMetrics, statusFromDates } from './metrics.js';
import { FIELD_LABELS, extractTerms, verifyEvidence } from './extract.js';
import { extractArticleText } from './text.js';
import { fetchMfnCandidates } from './sources/mfn.js';
import { fetchCisionCandidates, companyFromCisionPage } from './sources/cision.js';

export const USER_AGENT = 'Mozilla/5.0 (compatible; emissionsbevakning/1.0)';

// MFN sätter ofta bolagsnamnet först i rubriken ("GreenMerc AB (publ): GreenMerc offentliggör ...").
export const stripTitlePrefix = (title) => String(title ?? '').replace(/^[^:]{2,60}:\s+(?=\S.{20,})/, '');
const titleKey = (title) => stripTitlePrefix(title).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
const companyKey = (company) => String(company ?? '').toLowerCase().replace(/\b(ab|publ|asa|oyj|a\/s)\b|[^\p{L}\p{N}]+/gu, '');

export function selectCandidates(items) {
  const classified = items
    .filter((item) => !isThirdPartyPublisher(item.company))
    .map((item) => ({ ...item, ...classifyTitle(stripTitlePrefix(item.title)) }))
    .filter((item) => item.relevant);

  // Samma pressmeddelande kan komma från både MFN och Cision.
  const unique = new Map();
  for (const item of classified) {
    const key = titleKey(item.title);
    if (!unique.has(key)) unique.set(key, item);
  }

  // Bolag publicerar ofta samma besked på svenska och engelska. Behåll den svenska versionen.
  const groups = new Map();
  for (const item of unique.values()) {
    const key = `${companyKey(item.company)}|${item.publishedAt?.slice(0, 10)}`;
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  const selected = [...groups.values()].flatMap((group) =>
    group.some((item) => item.language === 'sv') ? group.filter((item) => item.language === 'sv') : group,
  );

  return selected.sort((a, b) => String(b.publishedAt).localeCompare(String(a.publishedAt)));
}

export async function collectCandidates({ fetchImpl = fetch } = {}) {
  const [mfn, cision] = await Promise.all([
    fetchMfnCandidates({ fetchImpl, userAgent: USER_AGENT }),
    fetchCisionCandidates({ fetchImpl, userAgent: USER_AGENT }),
  ]);
  const candidates = selectCandidates([...mfn.items, ...cision.items]);
  return {
    candidates,
    stats: { mfn: mfn.items.length, cision: cision.items.length, candidates: candidates.length },
    errors: [...mfn.errors, ...cision.errors],
  };
}

export async function buildRecord(candidate, { fetchImpl = fetch, openaiKey, model } = {}) {
  const response = await fetchImpl(candidate.url, {
    headers: { 'User-Agent': USER_AGENT },
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error(`Kunde inte hämta ${candidate.url}: HTTP ${response.status}`);
  const html = await response.text();
  let text = extractArticleText(html);
  if (text.length < 200 && candidate.preamble) text = `${candidate.title}\n${candidate.preamble}`;

  const extraction = await extractTerms(text, { apiKey: openaiKey, model, fetchImpl });
  const { terms, removed } = verifyEvidence(extraction.terms, text);
  const { values, checks } = computeMetrics(terms);
  if (removed.length > 0) {
    checks.push({
      level: 'info',
      message: `Följande uppgifter kunde inte beläggas med citat ur texten och visas inte: ${removed.map((field) => FIELD_LABELS[field] ?? field).join(', ')}.`,
    });
  }

  const pageCompany = candidate.source === 'cision' ? companyFromCisionPage(html) : null;
  const listedCompany = pageCompany ?? candidate.company;
  const company = (isMarketplacePublisher(listedCompany) ? terms.company_name : listedCompany) ?? terms.company_name ?? listedCompany;
  const issueType = terms.issue_type ?? candidate.issueType;
  const eventType = terms.event_type ?? candidate.eventType;
  const isSek = !terms.currency || /^sek$/i.test(terms.currency);

  return {
    company,
    row: {
      type: issueTypeLabel(issueType),
      issue_type: issueType,
      event_type: eventType,
      status: statusFromDates({ ...terms, event_type: eventType }),
      title: candidate.title,
      published_at: candidate.publishedAt,
      source: candidate.source,
      source_url: candidate.url,
      mfn_id: candidate.url,
      language: candidate.language,
      marketplace: terms.marketplace,
      currency: terms.currency,
      amount_msek: isSek && terms.gross_proceeds_max != null ? Math.round(terms.gross_proceeds_max / 10000) / 100 : null,
      subscription_price: terms.subscription_price,
      subscription_start: terms.subscription_start,
      subscription_end: terms.subscription_end,
      trading_start: terms.first_trading_day,
      avanza_url: null,
      nordnet_url: null,
      terms,
      metrics: values,
      checks,
      summary: terms.summary,
      ai_model: extraction.model,
      ai_generated_at: new Date().toISOString(),
    },
  };
}

async function alreadySaved(supabase, candidate) {
  const byUrl = await supabase.from('emissions').select('id').eq('mfn_id', candidate.url).limit(1);
  if (byUrl.error) throw new Error(`Supabase: ${byUrl.error.message}`);
  if (byUrl.data?.length) return true;
  const byTitle = await supabase.from('emissions').select('id').eq('title', candidate.title).limit(1);
  if (byTitle.error) throw new Error(`Supabase: ${byTitle.error.message}`);
  return Boolean(byTitle.data?.length);
}

async function companyId(supabase, name) {
  const existing = await supabase.from('companies').select('id').eq('name', name).limit(1);
  if (existing.error) throw new Error(`Supabase: ${existing.error.message}`);
  if (existing.data?.length) return existing.data[0].id;
  const created = await supabase.from('companies').insert([{ name, ticker: null, sector: null }]).select('id').single();
  if (created.error) throw new Error(`Supabase: ${created.error.message}`);
  return created.data.id;
}

async function mapWithConcurrency(items, limit, worker) {
  const results = [];
  let next = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const index = next++;
      results[index] = await worker(items[index], index);
    }
  });
  await Promise.all(runners);
  return results;
}

export async function runScrape({
  supabase,
  openaiKey,
  model,
  fetchImpl = fetch,
  maxItems = 8,
  concurrency = 4,
  timeBudgetMs = 40000,
  dryRun = false,
}) {
  const startedAt = Date.now();
  const { candidates, stats, errors } = await collectCandidates({ fetchImpl });

  const fresh = [];
  for (const candidate of candidates) {
    if (fresh.length >= maxItems) break;
    if (dryRun || !(await alreadySaved(supabase, candidate))) fresh.push(candidate);
  }

  const outcomes = await mapWithConcurrency(fresh, concurrency, async (candidate) => {
    if (Date.now() - startedAt > timeBudgetMs) return { title: candidate.title, status: 'uppskjuten' };
    try {
      const { company, row } = await buildRecord(candidate, { fetchImpl, openaiKey, model });
      if (dryRun) return { title: candidate.title, status: 'torrkörning', company, row };
      const { error } = await supabase.from('emissions').insert([{ ...row, company_id: await companyId(supabase, company) }]);
      if (error) throw new Error(`Supabase: ${error.message}`);
      return { title: candidate.title, status: 'sparad' };
    } catch (error) {
      return { title: candidate.title, status: 'fel', error: String(error.message ?? error) };
    }
  });

  return {
    ...stats,
    processed: outcomes.length,
    saved: outcomes.filter((outcome) => outcome.status === 'sparad').length,
    outcomes,
    errors,
    durationMs: Date.now() - startedAt,
  };
}
