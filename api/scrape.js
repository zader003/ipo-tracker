import { createClient } from '@supabase/supabase-js';
import { runScrape } from '../lib/pipeline.js';

// Körs dagligen av Vercel Cron (se vercel.json). Sätt CRON_SECRET i Vercel så att bara
// cron-jobbet kan starta körningen; Vercel skickar då "Authorization: Bearer <CRON_SECRET>".
export default async function handler(req, res) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.authorization !== `Bearer ${secret}`) {
    return res.status(401).json({ error: 'Obehörig' });
  }

  const url = process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL;
  // Skrivningar bör göras med service role-nyckeln. Anon-nyckeln fungerar bara om
  // databasens regler tillåter att vem som helst skriver, vilket inte rekommenderas.
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key) return res.status(500).json({ error: 'Supabase-miljövariabler saknas' });
  if (!process.env.OPENAI_API_KEY) return res.status(500).json({ error: 'OPENAI_API_KEY saknas' });

  try {
    const result = await runScrape({
      supabase: createClient(url, key, { auth: { persistSession: false } }),
      openaiKey: process.env.OPENAI_API_KEY,
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      maxItems: Number(process.env.SCRAPE_MAX_ITEMS) || 8,
      dryRun: req.query?.dryRun === '1',
    });
    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({ error: String(error.message ?? error) });
  }
}
