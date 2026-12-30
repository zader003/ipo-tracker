// Manuellt verktyg för insamlingen.
//
//   node scripts/analyze.mjs                 Visa vilka pressmeddelanden som hittas just nu (inga AI-anrop)
//   node scripts/analyze.mjs <url>           Läs ut villkoren ur ett pressmeddelande och skriv ut faktakortet
//   node scripts/analyze.mjs <url> --spara   Som ovan, och spara raden i Supabase
//
// Läser OPENAI_API_KEY och Supabase-nycklar från .env.

import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';
import { buildRecord, collectCandidates } from '../lib/pipeline.js';
import { classifyTitle } from '../lib/classify.js';

const args = process.argv.slice(2);
const url = args.find((arg) => arg.startsWith('http'));
const save = args.includes('--spara');

async function listCandidates() {
  const { candidates, stats, errors } = await collectCandidates();
  console.log(`MFN: ${stats.mfn} poster, Cision: ${stats.cision} poster, emissionskandidater: ${stats.candidates}`);
  for (const error of errors) console.log(`Fel: ${error}`);
  for (const c of candidates) {
    console.log(`${c.publishedAt?.slice(0, 10)}  ${c.source.padEnd(6)}  ${c.issueType.padEnd(18)}  ${c.eventType.padEnd(10)}  ${c.company}: ${c.title}`);
  }
}

async function analyzeOne() {
  const candidate = {
    url,
    source: url.includes('news.cision.com') ? 'cision' : 'mfn',
    title: '',
    company: null,
    publishedAt: null,
    ...classifyTitle(''),
  };
  const { company, row } = await buildRecord(candidate, {
    openaiKey: process.env.OPENAI_API_KEY,
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
  });
  console.log(JSON.stringify({ company, ...row }, null, 2));

  if (save) {
    const supabase = createClient(
      process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.VITE_SUPABASE_ANON_KEY,
    );
    let { data: existing } = await supabase.from('companies').select('id').eq('name', company).limit(1);
    let companyId = existing?.[0]?.id;
    if (!companyId) {
      const created = await supabase.from('companies').insert([{ name: company }]).select('id').single();
      if (created.error) throw new Error(created.error.message);
      companyId = created.data.id;
    }
    const { error } = await supabase.from('emissions').insert([{ ...row, company_id: companyId }]);
    if (error) throw new Error(error.message);
    console.log('Sparad i Supabase.');
  }
}

(url ? analyzeOne() : listCandidates()).catch((error) => {
  console.error(error.message ?? error);
  process.exit(1);
});
