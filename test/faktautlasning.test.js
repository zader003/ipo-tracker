import { test } from 'node:test';
import assert from 'node:assert/strict';

import { DATE_FIELDS, NUMBER_FIELDS, TERMS_SCHEMA, extractTerms, verifyEvidence } from '../lib/extract.js';
import { computeMetrics, statusFromDates } from '../lib/metrics.js';
import { buildRecord } from '../lib/pipeline.js';

const PRESSMEDDELANDE = `Bolaget AB offentliggör villkor för företrädesemission om cirka 10,0 MSEK
Erbjudandet i korthet
Teckningskurs: 2,00 kronor per aktie.
Företrädesemissionen omfattar högst 5 000 000 nya aktier. Antalet aktier före emissionen uppgår till 20 000 000.
Bolaget har erhållit teckningsförbindelser om cirka 2,0 MSEK och garantiåtaganden om cirka 5,0 MSEK.
Garantiersättningen uppgår till tolv (12) procent i form av nyemitterade aktier.
Emissionskostnaderna beräknas uppgå till cirka 1,2 MSEK.
Avstämningsdag är den 1 december 2026. Teckningsperioden löper från och med den 3 december 2026 till och med den 17 december 2026.`;

function modellsvar(overrides = {}) {
  const base = Object.fromEntries([...NUMBER_FIELDS, ...DATE_FIELDS].map((field) => [field, null]));
  return {
    company_name: 'Bolaget AB',
    issue_type: 'foretradesemission',
    event_type: 'villkor',
    marketplace: null,
    currency: 'SEK',
    ...base,
    subscription_price: 2,
    shares_before: 20000000,
    new_shares_max: 5000000,
    gross_proceeds_max: 10000000,
    commitments_amount: 2000000,
    guarantee_amount: 5000000,
    guarantee_fee_percent: 12,
    issue_costs: 1200000,
    record_date: '2026-12-01',
    subscription_start: '2026-12-03',
    subscription_end: '2026-12-17',
    ratio_text: null,
    guarantee_fee_form: 'aktier',
    lock_up_text: null,
    use_of_proceeds: null,
    advisers: [],
    summary: 'Bolaget AB genomför en företrädesemission om cirka 10 MSEK.',
    evidence: {
      ...Object.fromEntries([...NUMBER_FIELDS, ...DATE_FIELDS].map((field) => [field, null])),
      subscription_price: 'Teckningskurs: 2,00 kronor per aktie.',
      shares_before: 'Antalet aktier före emissionen uppgår till 20 000 000.',
      new_shares_max: 'högst 5 000 000 nya aktier',
      gross_proceeds_max: 'företrädesemission om cirka 10,0 MSEK',
      commitments_amount: 'teckningsförbindelser om cirka 2,0 MSEK',
      guarantee_amount: 'garantiåtaganden om cirka 5,0 MSEK',
      guarantee_fee_percent: 'tolv (12) procent i form av nyemitterade aktier',
      issue_costs: 'Emissionskostnaderna beräknas uppgå till cirka 1,2 MSEK.',
      record_date: 'Avstämningsdag är den 1 december 2026.',
      subscription_start: 'från och med den 3 december 2026',
      subscription_end: 'till och med den 17 december 2026',
    },
    ...overrides,
  };
}

test('schemat är giltigt för strikt structured output', () => {
  const check = (schema, path) => {
    if (schema.type === 'object' || (Array.isArray(schema.type) && schema.type.includes('object'))) {
      assert.equal(schema.additionalProperties, false, `${path}: additionalProperties`);
      assert.deepEqual([...schema.required].sort(), Object.keys(schema.properties).sort(), `${path}: required`);
      for (const [key, child] of Object.entries(schema.properties)) check(child, `${path}.${key}`);
    }
    if (schema.items) check(schema.items, `${path}[]`);
  };
  check(TERMS_SCHEMA, 'terms');
});

test('räknar utspädning, andelar och kontrollerar beloppet', () => {
  const { values, checks } = computeMetrics(modellsvar());
  assert.equal(values.dilution_percent, 20);
  assert.equal(values.issue_cost_percent, 12);
  assert.equal(values.commitments_percent, 20);
  assert.equal(values.guarantee_percent, 50);
  assert.equal(values.secured_percent, 70);
  assert.equal(values.implied_proceeds, 10000000);
  assert.equal(values.guarantee_fee_amount, 600000);
  assert.deepEqual(checks.map((check) => check.level), ['ok']);
});

test('varnar när siffror och datum inte hänger ihop', () => {
  const { checks } = computeMetrics(modellsvar({ gross_proceeds_max: 14000000, subscription_end: '2026-12-01' }));
  const messages = checks.map((check) => check.message).join(' ');
  assert.match(messages, /men angivet belopp är 14/);
  assert.match(messages, /slutar innan den börjar/);
});

test('tar bort värden som saknar citat i texten', () => {
  const svar = modellsvar();
  svar.evidence.issue_costs = 'Emissionskostnaderna uppgår till 3 MSEK.';
  svar.subscription_rate_percent = 150;
  svar.subscription_end = '17 december';
  svar.evidence.subscription_end = 'till och med den 17 december 2026';
  const { terms, removed } = verifyEvidence(svar, PRESSMEDDELANDE);
  assert.equal(terms.issue_costs, null);
  assert.equal(terms.subscription_rate_percent, null);
  assert.equal(terms.subscription_end, null);
  assert.equal(terms.subscription_price, 2);
  assert.deepEqual(removed.sort(), ['issue_costs', 'subscription_end', 'subscription_rate_percent']);
});

test('status följer teckningsperioden', () => {
  const terms = { subscription_start: '2026-12-03', subscription_end: '2026-12-17' };
  assert.equal(statusFromDates(terms, '2026-12-01'), 'upcoming');
  assert.equal(statusFromDates(terms, '2026-12-05'), 'active');
  assert.equal(statusFromDates(terms, '2026-12-18'), 'closed');
  assert.equal(statusFromDates({ event_type: 'utfall' }, '2026-12-18'), 'closed');
  assert.equal(statusFromDates({}, '2026-12-18'), 'unknown');
});

test('bygger en hel rad från pressmeddelande till faktakort', async () => {
  const requests = [];
  const fetchImpl = async (url, options) => {
    requests.push({ url, body: options?.body ? JSON.parse(options.body) : null });
    if (url.startsWith('https://api.openai.com/')) {
      return new Response(JSON.stringify({ model: 'testmodell', choices: [{ message: { content: JSON.stringify(modellsvar()) } }] }));
    }
    const html = `<html><nav>Meny</nav><article>${PRESSMEDDELANDE.split('\n').map((line) => `<p>${line}</p>`).join('')}</article></html>`;
    return new Response(html);
  };
  const candidate = {
    source: 'mfn',
    url: 'https://www.mfn.se/a/bolaget/villkor',
    company: 'Bolaget AB',
    title: 'Bolaget AB offentliggör villkor för företrädesemission',
    publishedAt: '2026-11-30T07:00:00.000Z',
    issueType: 'foretradesemission',
    eventType: 'villkor',
    language: 'sv',
  };
  const { company, row } = await buildRecord(candidate, { fetchImpl, openaiKey: 'test' });

  const prompt = requests[1].body.messages[1].content;
  assert.match(prompt, /Teckningskurs: 2,00 kronor per aktie/);
  assert.doesNotMatch(prompt, /Meny/);
  assert.equal(requests[1].body.response_format.type, 'json_schema');

  assert.equal(company, 'Bolaget AB');
  assert.equal(row.type, 'Företrädesemission');
  assert.equal(row.amount_msek, 10);
  assert.equal(row.metrics.dilution_percent, 20);
  assert.equal(row.ai_model, 'testmodell');
  assert.equal(row.avanza_url, null);
  assert.equal(row.mfn_id, candidate.url);
});

test('kräver API-nyckel', async () => {
  await assert.rejects(() => extractTerms('text', {}), /OPENAI_API_KEY saknas/);
});
