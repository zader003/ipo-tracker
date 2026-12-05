-- Nya kolumner för faktakort per pressmeddelande. Kör i Supabase (SQL Editor) innan
-- den nya versionen av /api/scrape driftsätts. Befintliga rader påverkas inte.

alter table emissions
  add column if not exists title text,
  add column if not exists published_at timestamptz,
  add column if not exists source text,
  add column if not exists language text,
  add column if not exists issue_type text,
  add column if not exists event_type text,
  add column if not exists marketplace text,
  add column if not exists currency text,
  add column if not exists terms jsonb,
  add column if not exists metrics jsonb,
  add column if not exists checks jsonb,
  add column if not exists summary text,
  add column if not exists ai_model text,
  add column if not exists ai_generated_at timestamptz;

create index if not exists emissions_mfn_id_idx on emissions (mfn_id);
create index if not exists emissions_title_idx on emissions (title);
create index if not exists emissions_published_at_idx on emissions (published_at desc);
