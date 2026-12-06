# Technical options for a shared, public highscore list on "Yr i bollen" (yr.nu)

Research date: 2026-12-06. Method note: in this session, direct page fetches to upstash.com, supabase.com, developers.cloudflare.com and firebase.google.com were blocked by the session's network allowlist (DNS failure). All web figures below therefore come from web-search summaries of the official pages linked, not from reading the pages in full. Every number should be re-checked on the linked page before it is relied on. The claude.ai artifact facts come straight from the artifact server's own capability and guide tools, which were available and were called.

Facts about the current game code (read from /home/user/ipo-tracker/yr-nu/index.html, 20.8 KB, one file):
- The score is "top speed" in revolutions per second: `rps = Math.abs(vel)/360`, where `vel` is degrees per second. It is shown with 1 decimal (`toLocaleString('sv-SE', …1 decimal)`, line 216) and stored in localStorage key `yr-rekord` with 2 decimals (lines 275 and 342). The record updates only when `rps > rec + 0.05` and the player is not dragging (line 342).
- Dragging clamps `vel` to ±2600 deg/s (line ~285), i.e. a drag-only maximum of 2600/360 ≈ 7.22 varv/s. But `kick()` (the "Snurra!" button, the "Upp och snurra" button and the six "Snurra så här" cards, +250 to +900 deg/s each), the Arrow keys (+180 deg/s) and "Åt andra hållet" (`-(|vel|+360)`) add to `vel` with no clamp. So repeated clicking makes the speed, and therefore the record, grow without limit. Any shared board needs that fixed (clamp `vel` everywhere) plus a server-side cap, or it will be filled by button-mashers within minutes.
- The dizziness meter `d` is capped at 0–100 %, so it is not usable as a ranking score.
- The owner's existing project already depends on `@supabase/supabase-js` (package.json) and its `api/scrape.js` is a Vercel Edge Function (`export const config = { runtime: 'edge' }`) that reads and writes Supabase tables with `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`; vercel.json runs `/api/scrape` as a daily cron at 08:00 UTC.

## 1. Inside the claude.ai artifact: what shared storage can a published page use?

### Takeaway
The tool exists (mcp__claude-artifacts__describe_capabilities) and was called. A published artifact can keep shared data with the `db` capability (a realtime document store, 25,000 documents per artifact), but only the owner, editors and organization members/Contributors can write to it; signed-in outside visitors can only read, and signed-out visitors get nothing. The page also cannot call any outside API (fetch to other hosts is blocked by its content security policy). So a truly public leaderboard where anyone types a name cannot run inside the claude.ai artifact; it has to live on yr.nu with its own backend.

### Cited Findings
- Capabilities a page may declare (runtime contract 0.2.103): artifact, assets, comments, db, desktop, dictation, downloads, files, mcp, room, sample, self (old name for artifact), tts, user. — [claude-artifacts describe_capabilities, no argument, queried 2026-12-06]
- How it is declared: a capability is granted with the `declare_capabilities` tool, whose `capabilities` argument is the page's whole declaration; for a new page you publish first and then declare; for an existing page gaining a capability you declare first, then publish the code that uses it. — [describe_capabilities, 2026-12-06]
- `db`: "keeps data outside the page: shared rows, per-person state". Declared as `capabilities:{db:{},user:{}}`; in page code `const db = await claude.use("db")`, which resolves `null` if the viewer is signed out or the view cannot run it. API is Firestore-like: `db.collection(...)`, `db.doc(...)`, get/set/update/delete, `where`/`orderBy`/`limit`, `onSnapshot` (live updates). — [describe_capabilities capability=db, 2026-12-06]
- `db` write access: "Only the owner can write, plus anyone invited by email as an editor (where the share menu offers that level), plus, on a plan with other members (such as Team or Enterprise), the members who can open the artifact, unless their sharing level is view-only." "Anyone else is an outside viewer: they never write, and read shared data only when signed in, through a public link or an email invitation." "A signed-out visitor has no data at all." Viewers, Commenters and every signed-in visitor from outside the organization hold the `view` level, which "only ever widens reads, never writes". — [describe_capabilities capability=db, types=true, 2026-12-06]
- `db` access rules: per-path minimum levels `view` < `interact` (Contributor) < `admin` (Editor/granted Owner) < `owner`, plus `self`; at most 64 rules; example "all read, each writes own": `db:{rules:[{path:"votes",read:"view",write:"owner"},{path:"votes/{self}",write:"interact"}]}`. — [describe_capabilities capability=db, 2026-12-06]
- `db` limits: at most 25,000 documents per artifact database; document body at most 256 KiB and 32 levels deep; queries have up to 10 filters, one `orderBy`, `limit` 1–1000, and run without indexes ("the store scans the collection, so keep queried collections modest — hundreds to low thousands of documents"); at most 64 active subscriptions per view; a per-viewer call-rate budget (number not given); writes are last-writer-wins with no transactions; `quota_exceeded` when the document count or size cap is hit; `resource_exhausted` for rate/subscription/scan budgets. Live delivery falls back to roughly 30-second polling when no realtime stream is available. — [describe_capabilities capability=db, types=true, 2026-12-06]
- `artifact` capability: shared state is embedded in the HTML and the page republishes itself with `artifact.publish(html)`; "For read-only viewers publish rejects not_granted/not_writer". — [describe_capabilities capability=artifact, 2026-12-06]
- `room` capability: reaches only whoever has the page open right now; "NOTHING persists, messages drop". — [describe_capabilities capability=room, 2026-12-06]
- `user` capability: answers who is viewing for "the owner's organization and invited guests; others are absent". — [describe_capabilities capability=user, 2026-12-06]
- Content security policy for artifact pages: "fetch, XMLHttpRequest and WebSocket to other hosts are blocked"; localStorage "reaches no other viewer or device". — [claude-artifacts guide, topic=pages, queried 2026-12-06]
- Data visible to readers: "anyone who can read a db document can see when it was last written". — [describe_capabilities, 2026-12-06]

### Inferences
- A leaderboard inside the artifact would work only for a closed group (people in the owner's Claude organization, or people invited as editors). Members of the public opening a public link would at best see the list (if signed in to Claude) but could never add a score.
- Because outside fetches are blocked, the artifact version cannot even display a leaderboard stored on yr.nu/Vercel/Supabase. Realistic split: the claude.ai artifact keeps the localStorage personal record only, maybe with a plain link "Topplistan finns på yr.nu"; the shared board lives only on the self-hosted yr.nu copy.
- If the owner still wanted an in-artifact board for friends/colleagues, a design would be one document per player under `scores/{self}` (read `view`, write `owner` on the prefix so the owner can moderate) and a query `orderBy("best","desc").limit(10)`; 25,000 documents is far more than needed.

### Gaps
- The per-viewer call-rate budget for `db` is not stated in the tool output.
- Whether the owner's Claude plan is personal (no other members who could write) or Team/Enterprise was not checked; it only matters for the closed-group variant.

## 2. On Vercel (the owner's existing host, Hobby plan)

### Takeaway
Vercel no longer has its own KV; Redis on Vercel today means Upstash Redis added through the Vercel Marketplace. Upstash's free tier (500,000 commands per month, 256 MB, EU regions Frankfurt and Ireland) plus one Edge Function in `api/` is the closest fit to the existing setup: a sorted set gives top-N, rank and daily/weekly boards in a handful of commands. Edge Config and Blob are not suited to frequent score writes.

### Cited Findings
- Vercel KV: "If you had an existing Vercel KV store, we automatically moved it to Upstash Redis in December 2024"; new stores are created through the Upstash Marketplace integration. — [Vercel docs, Redis](https://vercel.com/docs/redis); [Vercel changelog, Upstash joins the Vercel Marketplace](https://vercel.com/changelog/upstash-joins-the-vercel-marketplace)
- A Vercel community answer (not official docs) advises switching from `@vercel/kv` to `@upstash/redis`. — [Vercel Community, Alternatives to Vercel KV?](https://community.vercel.com/t/alternatives-to-vercel-kv/43233)
- Upstash Redis free tier: 500K commands per month, max 256 MB data (one Upstash page/blog says 250 MB), no credit card. This replaced an older 10,000-commands-per-day limit that some third-party guides still quote. — [Upstash docs, pricing](https://upstash.com/docs/redis/overall/pricing); [Upstash pricing](https://upstash.com/pricing/redis); [Upstash blog, new pricing](https://upstash.com/blog/redis-new-pricing)
- Number of free databases is disputed: one source says one free database per account, a community post quotes "up to 10 Redis databases for free". — [Upstash pricing](https://upstash.com/pricing/redis); [Vercel Community thread](https://community.vercel.com/t/alternatives-to-vercel-kv/43233)
- Upstash pay-as-you-go: $0.20 per 100K commands after the free tier. — [Upstash docs, pricing](https://upstash.com/docs/redis/overall/pricing)
- Upstash regions include eu-west-1 (Ireland), eu-central-1 (Frankfurt) and eu-west-2 (London); no Stockholm region was found. Global (replicated) databases are allowed on the free tier with at most one read region. — [Upstash docs, Global Database](https://upstash.com/docs/redis/features/globaldatabase)
- Upstash's ZREVRANGE doc notes the command is not yet supported in the `@upstash/redis` client (use via REST/other clients). — [Upstash docs, ZREVRANGE](https://upstash.com/docs/redis/commands/sorted-set/zrevrange)
- Redis sorted-set leaderboard pattern: ZADD writes scores (creating the key if absent), ZREVRANGE fetches the top 10 in O(log(N)+M). Upstash's own leaderboard tutorial uses `zadd` + `zrevrange` for top 10. — [Redis, leaderboard use case](https://redis.io/docs/latest/develop/use-cases/leaderboard/); [Upstash blog, leaderboard with Upstash Redis and Fly.io](https://upstash.com/blog/redis-leaderboard-fly)
- Vercel Hobby function invocations: current docs say first 1,000,000 per month; older snapshots and a February 2026 email reported to a user said 100,000. Max function duration 300 s on Hobby. If Hobby usage limits are exceeded, "you will have to wait until 30 days have passed before you can use the feature again". Hobby is for personal, non-commercial use. Cached responses do not count as invocations. — [Vercel docs, Hobby plan](https://vercel.com/docs/plans/hobby); [Vercel Community, invocation limit discrepancy (2026-02-04)](https://community.vercel.com/t/vercel-hobby-tier-function-invocation-limit-discrepancy-between-dashboard-and-email/32796.md); [Vercel fair use guidelines](https://vercel.com/docs/limits/fair-use-guidelines)
- Edge Config (now also called Global Config): up to 10 stores per account depending on plan, max 3 per project; a Vercel pricing page lists 100K reads and 100 writes per month included (plan not clearly stated). It is built for rarely changed, read-heavy config. — [Vercel docs, Edge Config limits](https://vercel.com/docs/edge-config/edge-config-limits); [Vercel docs, Edge Config pricing](https://vercel.com/docs/pricing/edge-config)
- Vercel Blob is listed as available on Hobby; a 1 GB included storage figure appeared only in a garbled table and is unconfirmed. — [Vercel docs, Hobby plan](https://vercel.com/docs/plans/hobby)
- The existing project already runs an Edge Function in `api/` and a daily cron (vercel.json: `/api/scrape`, `0 8 * * *`). — [local file /home/user/ipo-tracker/vercel.json; /home/user/ipo-tracker/api/scrape.js]

### Inferences
- Minimal Vercel + Upstash implementation (about 40–60 lines in one new file `api/topplista.js`, Edge runtime like `scrape.js`, plus `npm i @upstash/redis`):
  - POST `{name, best}`: validate name (trim, 1–16 characters, no control characters), validate `0 < best <= 7.3` (after clamping the game), convert to integer hundredths `c = Math.round(best*100)`; then in one pipeline: `ZADD yr:all GT c name`, `ZADD yr:d:2026-12-06 GT c name` + `EXPIRE … 3 days`, `ZADD yr:w:2026-W49 GT c name` + `EXPIRE … 15 days`, and `ZREMRANGEBYRANK key 0 -101` on each to keep only the top 100. `GT` keeps a player's best instead of overwriting it with a lower score.
  - GET `?board=all|day|week`: `zrange(key, 0, 9, { rev: true, withScores: true })` (Redis ≥ 6.2 ZRANGE … REV replaces ZREVRANGE, which avoids the client gap noted above); optional `ZREVRANK key name` for "your place".
  - Set `Cache-Control: s-maxage=10, stale-while-revalidate=30` on GET so most board views are served from Vercel's cache and use neither a function invocation nor a Redis command.
- Command budget: about 8–10 Redis commands per submitted score (3 ZADD, 3 trims, 2 EXPIRE, maybe a rate-limit counter) and 1 per uncached board read. 20,000 plays/month with every play submitting would be about 200K commands, under the 500K free tier; overflow costs $0.20 per 100K. Upstash counts each command inside a pipeline (assumption, verify).
- Edge Config (≈100 writes/month in the snippet) and Blob (whole-file overwrite, no atomic update, race conditions when two players save at once) are both a poor fit for scores.
- Hosting yr.nu as a Vercel project means the page and `/api/topplista` share one origin: no CORS setup, no keys in the browser, and the Redis token stays server-side.
- Tie-break: Redis orders equal scores by member name; if "first to reach it wins" matters, encode time into the score (e.g. `c * 1e10 + (9999999999 - unixSeconds)`).

### Gaps
- Exact current free-tier limits for an Upstash database created through the Vercel Marketplace (vs. directly at upstash.com), and the env-var names it injects (`KV_REST_API_URL`/`KV_REST_API_TOKEN` vs `UPSTASH_REDIS_REST_URL`/`…_TOKEN`), were not verified this session.
- Whether a Hobby project can pin its functions to an EU region (fra1 Frankfurt or arn1 Stockholm) was not verified; Edge runtime functions run near the visitor.
- Vercel's 1M vs 100K Hobby invocation figure is contradictory in Vercel's own material (Feb 2026); either is ample at this traffic.
- Vercel Postgres (now Neon via the Marketplace) Hobby specifics were not re-verified; see Neon under section 3.

## 3. Alternatives: Supabase, Firebase, Cloudflare, Neon, PocketBase, hosted game leaderboards

### Takeaway
Supabase is the strongest alternative and the owner already uses it: a `scores` table with row-level security can be read and written straight from the browser with the anon key, in an EU region (Stockholm, eu-north-1), on a free plan with 500 MB. Its weak points are the 7-day inactivity pause and no built-in rate limit on anonymous inserts. Cloudflare Workers + D1 (EU jurisdiction) is a good free option if yr.nu were hosted on Cloudflare; Firestore works but its free quota counts every document read; PocketBase and hosted game-leaderboard services add a server or a third party for little gain.

### Cited Findings
- Supabase Free plan: 500 MB database, 2 active projects, free projects paused after 1 week of inactivity; RLS ("custom access controls") included. A third-party source also cites 50,000 monthly active users. — [Supabase pricing](https://supabase.com/pricing)
- Supabase pausing: Free projects are paused if they do not receive "sufficient user database activity over the past week"; Pro, Team and Enterprise are never paused; a warning email is sent before pausing. Third-party keep-alive tools exist but are unofficial. — [Supabase docs, Project Pausing](https://supabase.com/docs/guides/platform/free-project-pausing); [Supabase KB, Do Supabase projects pause?](https://supabase.com/kb/faqs/platform/free-project-pausing)
- One search source said the "500 MB" may refer to RAM rather than database size; the pricing page summary lists 500 MB database space. — [DEV Community, Supabase free tier limits in 2026](https://dev.to/mahdi_benrhouma_fe1c6005/supabase-free-tier-limits-in-2026-what-you-actually-get-and-when-you-will-hit-them-4mhe); contradicted by [Supabase pricing](https://supabase.com/pricing)
- Supabase regions include "North EU (Stockholm) eu-north-1"; the database, Auth and Storage are hosted in the chosen AWS region. — [Supabase docs, Regions](https://supabase.com/docs/guides/platform/regions)
- Firestore free (Spark) quota: 50,000 document reads/day, 20,000 writes/day, 20,000 deletes/day, 10 GiB outbound per month; quotas reset around midnight Pacific time; only one database per project qualifies for the free quota (named databases do not). Enterprise edition lists different free units (40,000 writes/day). — [Firestore quotas and limits](https://docs.cloud.google.com/firestore/quotas); [Firebase pricing plans](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans)
- Cloudflare Workers Free: 100,000 requests per day, 10 ms CPU per invocation, static-asset requests free and unlimited. — [Cloudflare Workers pricing](https://developers.cloudflare.com/workers/about/pricing)
- Cloudflare D1 Free: 5 million rows read/day, 100,000 rows written/day, 5 GB total storage; index updates count as extra rows written; limits reset at 00:00 UTC; when exceeded, D1 queries return errors until reset. Sources disagree on when enforcement began (release notes: 2025-02-10; a changelog entry: 2026-09-01). — [Cloudflare D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/); [Cloudflare changelog, D1 free tier limit enforcement](https://developers.cloudflare.com/changelog/post/2026-09-01-d1-free-tier-limit-enforcement/)
- D1 data location: `--jurisdiction eu` (set only at creation, cannot be changed) guarantees EU storage; `--location weur` is only a latency hint; if both are set the jurisdiction wins. (Changelog entry dated 2025-11-05.) — [Cloudflare D1 data location](https://developers.cloudflare.com/d1/configuration/data-location/); [Cloudflare changelog, D1 jurisdiction](https://developers.cloudflare.com/changelog/2025-11-05-d1-jurisdiction/)
- Cloudflare Workers KV Free: 100,000 reads/day, 1,000 writes/day, 1,000 deletes/day, 1,000 lists/day; at most 1 write per second to the same key on all plans; a jurisdiction-restricted namespace can still be cached outside it. — [Cloudflare KV pricing](https://developers.cloudflare.com/kv/platform/pricing); [Cloudflare KV limits](https://developers.cloudflare.com/kv/platform/limits); [Cloudflare KV data location](https://developers.cloudflare.com/kv/reference/data-location/index.md)
- Neon Free (Neon FAQ updated November 2026): $0, 100 projects, 100 CU-hours of compute per project per month, 1 GB storage per project (20 GB total), 5 GB network transfer per project per month; computes suspend after 5 minutes idle (cannot be disabled on Free). Older Neon pages say 0.5 GB/project and 190 compute hours (outdated). Launch plan: $0.106/CU-hour, $0.35/GB-month. — [Neon FAQ, free plan limits](https://neon.com/faqs/free-plan-limits-and-quotas); [Neon docs, plans](https://neon.com/docs/introduction/plans)
- PocketBase hosting: PocketHost FAQ says the free tier is limited to one project (another PocketHost page lists paid tiers, so terms may have changed); a third-party post says PocketBase Cloud has a free plan with 1 instance and 50 MB storage and that PocketHost now offers a 7-day trial instead; self-hosting on Google Cloud e2-micro or Oracle Always Free is suggested by PocketBase's FAQ. — [PocketHost FAQ](https://pockethost.io/docs/overview/faq/); [DEV Community, PocketBase Cloud vs PocketHost](https://dev.to/tienbuilds/pocketbase-cloud-vs-pockethost-an-honest-pricing-breakdown-5da5); [PocketBase FAQ](https://pocketbase.io/faq/)
- Hosted game-leaderboard services: dreamlo is described as free and non-commercial, but users report a 25-entry limit (possibly dated), no HTTPS, and past downtime; LootLocker is described by developers as free and quick to set up, but its current free quotas were not found; Danqzq's Leaderboard Creator is free and uses TLS (Unity-oriented). — [dreamlo on Unity Asset Store](https://assetstore.unity.com/packages/tools/network/dreamlo-com-free-instant-leaderboards-and-promocode-system-3862); [itch.io forum post](https://itch.io/post/8990171); [LootLocker pricing](https://lootlocker.com/pricing)

### Inferences
- Supabase is likely the least new infrastructure: the owner already has a Supabase project and client library. Adding a `yr_scores` table to the existing project avoids the 2-active-project limit, and the existing daily scrape cron probably keeps that project active, which addresses the 7-day pause (assumption: the cron's database writes count as "activity"; verify). A brand-new free project for the toy alone would risk pausing in quiet weeks.
- Supabase browser-direct sketch (about 15 lines SQL + 20 lines JS): table `yr_scores(id identity, name text check (char_length(name) between 1 and 16), centi int check (centi between 1 and 730), created_at timestamptz default now())`, index on `(centi desc, created_at)`; RLS on; policies: `select` to `anon` using `true`, `insert` to `anon` with the same checks; no update/delete policy. Browser: `supabase.from('yr_scores').insert({name, centi})` and `.select('name,centi,created_at').order('centi',{ascending:false}).limit(10)`. Risk: the anon key is public, so anyone can script thousands of inserts; there is no per-IP limit in RLS. Safer variant: keep inserts behind a Vercel function (or a Postgres RPC with checks) and allow only `select` to anon.
- Firestore: a top-10 view costs 10 document reads, so the 50,000 reads/day free quota is about 5,000 board views a day before caching; plus Firebase SDK weight (~tens of KB) in a 21 KB page. Workable but heavier than needed.
- Cloudflare Workers + D1 is free and EU-resident with `--jurisdiction eu`, but it means a second platform and Wrangler deploys next to Vercel; it makes most sense only if yr.nu's DNS/hosting moves to Cloudflare. KV is a poor fit (1,000 writes/day, 1 write/s per key, eventual consistency).
- Neon (Postgres) works from a Vercel function but scale-to-zero after 5 minutes adds a cold-start delay on the first request after idle; overkill for a top-10 list compared with Redis or the existing Supabase.
- PocketBase needs a server or a third-party host with unclear free terms; dreamlo/LootLocker add a third party with unclear EU residency, HTTPS and longevity. Not recommended here.

### Gaps
- Firestore's EU location names and whether a Stockholm region (Google Cloud europe-north2) is available for Firestore were not confirmed; europe-north1 is Finland (not verified this session).
- Neon's EU regions and the exact Vercel-Marketplace Neon free terms were not verified.
- Supabase: whether anonymous inserts can be rate limited inside Postgres (e.g. via request headers) was not researched; current exact egress/API limits of the free plan were not retrieved.
- LootLocker's current free-tier quotas and data location were not found.

## 4. A minimal, sensible data model and API

### Takeaway
Store one row per submitted best: name, score as integer hundredths of varv/s, timestamp. Serve three boards (today, this week, all time), each top 10, keeping at most the best entry per name. With Redis use three sorted sets with `ZADD … GT`, expiry on day/week keys and a trim to the top 100; with Postgres use one table and `ORDER BY … LIMIT 10` with a date filter. Pagination is unnecessary for a top 10; use offset or keyset only if a "show more" view is added.

### Cited Findings
- Sorted sets are Redis's standard leaderboard structure: ZADD adds/updates members by score, ZREVRANGE returns the highest scores first in O(log(N)+M). — [Redis, leaderboard use case](https://redis.io/docs/latest/develop/use-cases/leaderboard/); [Redis, How to build a real-time leaderboard](https://redis.io/tutorials/howtos/leaderboard/)
- The game's score is a float in varv/s, stored with 2 decimals locally, displayed with 1 decimal; drag maximum ≈ 7.22 varv/s (2600 deg/s clamp) but unbounded via buttons/keys because `kick()` does not clamp. — [local file /home/user/ipo-tracker/yr-nu/index.html, lines 216, 275, ~285, 342]
- Artifact-page guide on untrusted shared text: values from shared data or other viewers "are never markup … set them with textContent, or escape". — [claude-artifacts guide/describe_capabilities, 2026-12-06]

### Inferences
- Fields: `name` (string, trimmed, Unicode-normalized, 1–16 characters, displayed with `textContent` to avoid XSS), `centi` (integer, best varv/s × 100; integers avoid float rounding and make ties exact), `created_at` (server time, UTC; compute "today"/"this week" in Europe/Stockholm). Optional: `client_id` (random UUID kept in localStorage) to let a player update their own entry and to rate-limit, without storing IP addresses.
- Boards: all-time, weekly (ISO week, Stockholm time), daily. Redis keys `yr:all`, `yr:w:YYYY-Www` (EXPIRE ~15 days), `yr:d:YYYY-MM-DD` (EXPIRE ~3 days). Postgres: `where created_at >= date_trunc('day', now() at time zone 'Europe/Stockholm') at time zone 'Europe/Stockholm'`, plus `distinct on (lower(name))` or a `max(centi) group by lower(name)` to show one line per name.
- Keep only top N: Redis `ZREMRANGEBYRANK key 0 -(N+1)` after each insert (N = 100 is generous); Postgres can keep all rows (10,000 plays/month is a few MB per year) or delete rows outside the top 100 per board with a nightly job (the existing cron could do it).
- API: `GET /api/topplista?board=day|week|all` → `[{rank, name, varv: 6.84}]` (cacheable for ~10 s); `POST /api/topplista {name, varv}` → `{rank, board}`. Pagination only if needed: `?offset=10` (Redis `ZRANGE … REV LIMIT`, SQL `OFFSET`) or keyset on `(centi, created_at, id)`.
- Submission flow: when the speed drops back after a new personal best, show a small form "Skriv ditt namn" (remember the name in localStorage), submit once per new personal best, not every frame.
- Cheat resistance (no auth possible for an anonymous toy): fix the unclamped `kick()` so the in-game maximum is about 7.2 varv/s; reject anything above that server-side; rate-limit per client id/IP (e.g. 1 submit per 10 s); trim to top N; allow the owner to delete entries (Upstash console / Supabase table editor). A determined person can still POST 7.22 with curl; the cap means the board then saturates at the physical maximum, so a tie-break by earliest time keeps it fair.
- Name moderation: length limit, a small block list for slurs, and a manual delete path; also a line under the form saying the name is shown publicly (GDPR-friendly; do not ask for real names).

### Gaps
- No source was searched on Swedish/EU legal requirements for publishing user-entered nicknames; the GDPR note above is a cautious inference only.

## 5. Effort and running cost at low traffic (hundreds to tens of thousands of plays per month)

### Takeaway
Every realistic option is free at this traffic; the differences are effort, number of platforms and EU residency. Upstash Redis via Vercel or a table in the existing Supabase project are each roughly 1–3 hours of work and about 60–120 new lines (API + form + list in index.html). The claude.ai artifact cannot host a public board at all.

### Cited Findings
- Upstash: free up to 500K commands/month, then $0.20 per 100K commands. — [Upstash docs, pricing](https://upstash.com/docs/redis/overall/pricing)
- Vercel Hobby: 1,000,000 function invocations/month in current docs (100,000 in older material); exceeding a Hobby limit blocks the feature until 30 days have passed; non-commercial use only. — [Vercel docs, Hobby plan](https://vercel.com/docs/plans/hobby)
- Supabase Free: 500 MB database, 2 active projects, pause after 1 week of low activity. — [Supabase pricing](https://supabase.com/pricing)
- Firestore Spark: 50K reads, 20K writes, 20K deletes per day. — [Firestore quotas](https://docs.cloud.google.com/firestore/quotas)
- Cloudflare Workers Free 100K requests/day; D1 Free 5M rows read and 100K rows written per day, 5 GB. — [Workers pricing](https://developers.cloudflare.com/workers/about/pricing); [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/)
- Neon Free: 100 CU-hours/project/month, 1 GB/project (Nov 2026). — [Neon FAQ](https://neon.com/faqs/free-plan-limits-and-quotas)

### Inferences
- Comparison at up to ~50,000 plays/month (all estimates mine; free-tier figures as cited above, December 2026):

| Option | Works on yr.nu | Works in claude.ai artifact | EU data | New code (approx.) | Platforms to manage | Monthly cost at this traffic | Main risk |
|---|---|---|---|---|---|---|---|
| claude.ai artifact `db` | No (claude.ai only) | Only for signed-in org members/editors, not the public | Not stated | ~50 lines | 0 | $0 | Public visitors cannot write |
| Vercel function + Upstash Redis (Marketplace) | Yes | No (fetch blocked) | Frankfurt/Ireland | ~50 API + ~60 page | Vercel + Upstash account | $0 (≈ $0.20 per extra 100K commands) | Free-tier terms via Marketplace unverified |
| Supabase table in existing project, browser-direct with RLS | Yes | No | Stockholm (eu-north-1) available; existing project's region not checked | ~15 SQL + ~60 page | Already in use | $0 | Anonymous spam inserts; pause if project goes idle |
| Supabase table + insert via Vercel function | Yes | No | as above | ~40 API + ~60 page | Already in use | $0 | Slightly more code |
| Cloudflare Worker + D1 (`jurisdiction eu`) | Yes, if routed via Cloudflare | No | EU guaranteed | ~60 Worker + ~60 page + wrangler setup | New platform | $0 | Second deploy pipeline |
| Firestore | Yes | No | EU locations exist (not verified this session) | ~70 page + rules + SDK | New platform | $0 | Per-document read counting, SDK size |
| Neon Postgres via Vercel | Yes | No | Not verified | ~50 API + ~60 page | Vercel + Neon | $0 | Cold start after 5 min idle |
| PocketBase | Yes | No | Depends on host | ~60 page + server | Server to run | $0–5 (VPS) | Hosting and upkeep |
| dreamlo / LootLocker | Yes | No | Unclear | ~40 page | Third party | $0 | HTTPS/longevity/residency unclear |

- At hundreds of plays/month, all free tiers are used at well under 1 %. At tens of thousands, the tightest budget is still comfortable: e.g. 50,000 plays with 20 % submitting a new best = 10,000 submits × ~9 commands + uncached reads ≈ 100–150K Redis commands/month, under 500K.
- Effort ranking (lowest first): Supabase table in the existing project (browser-direct) ≈ Vercel + Upstash < Supabase via Vercel function < Cloudflare D1 < Firestore < PocketBase. Any choice also needs the game-side work: clamp `kick()`, a name form, a board view with tabs (Idag / Veckan / Alla tider), and empty/error states, roughly half of the total effort.
- Domain/hosting cost for yr.nu itself is outside this topic.

### Gaps
- Real traffic expectations for yr.nu are unknown; estimates assume 1 board view per play and 10–20 % of plays submitting.
- The region of the owner's existing Supabase project was not checked (it determines whether reusing it keeps data in the EU).
