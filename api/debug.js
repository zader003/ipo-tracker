import { collectCandidates } from '../lib/pipeline.js';

// Visar vilka pressmeddelanden insamlingen hittar just nu, utan AI-anrop och utan att spara något.
export default async function handler(req, res) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.authorization !== `Bearer ${secret}`) {
    return res.status(401).json({ error: 'Obehörig' });
  }
  try {
    const { candidates, stats, errors } = await collectCandidates();
    return res.status(200).json({
      ...stats,
      errors,
      candidates: candidates.slice(0, 50).map(({ source, company, title, publishedAt, issueType, eventType, url }) => ({
        source, company, title, publishedAt, issueType, eventType, url,
      })),
    });
  } catch (error) {
    return res.status(500).json({ error: String(error.message ?? error) });
  }
}
