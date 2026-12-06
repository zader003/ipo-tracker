// Topplista för yr.nu: flest varv på 10 sekunder.
// Körs som en Vercel-funktion och sparar i Upstash Redis via dess REST-API.
//
// Miljövariabler (sätts i Vercel):
//   UPSTASH_REDIS_REST_URL och UPSTASH_REDIS_REST_TOKEN
//     (eller KV_REST_API_URL och KV_REST_API_TOKEN, som Vercels Upstash-koppling kan sätta)
//   TOPPLISTA_SECRET  lång slumpad sträng som signerar rundor
//   TOPPLISTA_ADMIN   lång slumpad sträng för ägarens borttagning och anmälningar
//
// Sparas: förnamn, antal varv och datum. Inga IP-adresser sparas.
// En gång per dygn raderas namn vars rekord på Alla tider är äldre än ett år,
// och namn som inte längre finns på någon lista.

export const config = { runtime: 'edge' };

const MAX_VARV = 75;          // spelet tillåter högst 2600 grader/s, alltså cirka 72,2 varv på 10 s
const RUNDA_MS = 10000;       // en runda är 10 sekunder lång
const RUNDA_MAX_MS = 30 * 60 * 1000;
const BEHALL = 200;           // så många namn sparas per lista
const VISA = 10;
const PER_MINUT = 6;          // inskick per anonym nyckel och minut
const PER_TIMME = 3000;       // inskick totalt per timme
const SPARA_DAGAR = 365;      // ett namn på Alla tider raderas ett år efter sitt senaste rekord

const K = {
  alla: 'yr:alla',
  dag: (d) => 'yr:dag:' + d,
  namn: 'yr:namn',
  datum: 'yr:datum',
  agare: 'yr:agare',
  anmalda: 'yr:anmalda',
  runda: (id) => 'yr:runda:' + id,
  takt: (h) => 'yr:takt:' + h,
  timme: (h) => 'yr:timme:' + h,
  stadat: (d) => 'yr:stadat:' + d,
};

// Ord som inte får ingå i ett namn. Jämförs utan accenter och bindestreck.
const SPARR_DEL = ['fitt', 'kuk', 'horunge', 'hora', 'neger', 'negr', 'nigg', 'hitler', 'nazist', 'fuck', 'cunt', 'whore', 'slut', 'bitch',
  'penis', 'vagina', 'knull', 'runk', 'pedofil', 'pedo', 'rape', 'valdtakt', 'javl', 'helvet', 'bajs', 'skit', 'retard', 'idiot', 'mongo',
  'porr', 'porn', 'blatte', 'svartskall', 'zigenar', 'faggot', 'fagot', 'shit', 'piss', 'cock', 'efterbliv'];
const SPARR_HELA = new Set(['bog', 'bogen', 'flata', 'homo', 'transa', 'sex', 'anal', 'nazi', 'heil', 'sieg', 'kkk', 'cp', 'fag', 'fan',
  'satan', 'kat', 'snopp', 'mutta', 'pitt', 'pung', 'arsle', 'kiss', 'kuken', 'dum', 'dumbom', 'neger', 'nigga']);
const UNDANTAG = ['horace', 'horatio', 'kukka', 'kukku'];

const enc = new TextEncoder();
let nyckelP = null;

function json(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra },
  });
}
const fel = (text, status = 400) => json({ fel: text }, status);

function env() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  return { url, token, secret: process.env.TOPPLISTA_SECRET || '', admin: process.env.TOPPLISTA_ADMIN || '' };
}

async function redis(cmds) {
  const { url, token } = env();
  const res = await fetch(url.replace(/\/$/, '') + '/pipeline', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmds),
  });
  if (!res.ok) throw new Error('redis ' + res.status);
  const out = await res.json();
  return out.map((x) => {
    if (x.error) throw new Error(x.error);
    return x.result;
  });
}

const b64u = (u8) => btoa(String.fromCharCode(...u8)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function hmac(msg) {
  nyckelP ||= crypto.subtle.importKey('raw', enc.encode(env().secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', await nyckelP, enc.encode(msg));
  return b64u(new Uint8Array(sig));
}
function lika(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let x = 0;
  for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return x === 0;
}

const datum = (ms = Date.now()) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Stockholm' }).format(new Date(ms));

const arBokstav = (c) => /\p{L}/u.test(c) && /\p{Script=Latin}/u.test(c);
export { stada };
export function kollaNamn(raw) {
  const n = String(raw ?? '').normalize('NFC').trim();
  if (n.length < 2 || n.length > 15) return { fel: 'Skriv ett förnamn med 2–15 bokstäver.' };
  const delar = n.split('-');
  if (delar.length > 2 || delar.some((d) => !d || ![...d].every(arBokstav))) return { fel: 'Bara bokstäver, och högst ett bindestreck.' };
  const namn = delar.map((d) => d[0].toLocaleUpperCase('sv') + d.slice(1).toLocaleLowerCase('sv')).join('-');
  const key = namn.toLocaleLowerCase('sv');
  const platt = key.normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z]/g, '');
  const sparrad = SPARR_HELA.has(platt) || (SPARR_DEL.some((w) => platt.includes(w)) && !UNDANTAG.some((u) => platt.includes(u)));
  if (sparrad) return { fel: 'Det namnet går inte att använda. Skriv ditt förnamn.' };
  return { namn, key };
}

async function takt(req) {
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'okand';
  const h = (await hmac('ip:' + ip + ':' + datum())).slice(0, 16);
  const timme = new Date().toISOString().slice(0, 13);
  const [, n, , total] = await redis([
    ['SET', K.takt(h), '0', 'EX', '60', 'NX'],
    ['INCR', K.takt(h)],
    ['SET', K.timme(timme), '0', 'EX', '3700', 'NX'],
    ['INCR', K.timme(timme)],
  ]);
  if (n > PER_MINUT) return fel('Sakta i backarna! Vänta en minut och försök igen.', 429);
  if (total > PER_TIMME) return fel('Topplistan tar en kort paus. Försök igen senare.', 503);
  return null;
}

async function lista(key, withDate) {
  const r = await redis([['ZRANGE', key, '0', String(VISA - 1), 'REV', 'WITHSCORES']]);
  const flat = r[0] || [];
  const rows = [];
  for (let i = 0; i < flat.length; i += 2) rows.push({ key: flat[i], varv: Number(flat[i + 1]) / 100 });
  if (!rows.length) return rows;
  const keys = rows.map((x) => x.key);
  const cmds = [['HMGET', K.namn, ...keys]];
  if (withDate) cmds.push(['HMGET', K.datum, ...keys]);
  const [namn, dat] = await redis(cmds);
  return rows.map((x, i) => ({ namn: namn[i] || x.key, key: x.key, varv: x.varv, ...(withDate ? { datum: dat[i] || '' } : {}) }));
}

// Listan sparas 30 sekunder i Vercels cache, så att de flesta besök inte kostar något i databasen.
// Sidan lägger själv in det spelaren just sparat eller tagit bort.
async function hamta() {
  const [idag, alla] = await Promise.all([lista(K.dag(datum()), false), lista(K.alla, true)]);
  return json({ dag: datum(), idag, alla }, 200, { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=30' });
}

async function start() {
  const id = crypto.randomUUID();
  const t = Date.now();
  const sig = await hmac(`runda:${id}.${t}`);
  return json({ token: `${id}.${t}.${sig}` });
}

async function spara(req, body) {
  const [id, t, sig] = String(body.token || '').split('.');
  const alder = Date.now() - Number(t);
  if (!id || !t || !lika(sig, await hmac(`runda:${id}.${t}`))) return fel('Rundan kunde inte kontrolleras. Kör en ny runda.');
  if (!(alder >= RUNDA_MS)) return fel('Rundan hann inte bli klar. Kör en ny runda.');
  if (alder > RUNDA_MAX_MS) return fel('Rundan är för gammal. Kör en ny runda.');

  const varv = Number(body.varv);
  if (!Number.isFinite(varv) || varv <= 0 || varv > MAX_VARV) return fel('Det resultatet går inte att spara.');
  const poang = Math.round(varv * 100);

  const n = kollaNamn(body.namn);
  if (n.fel) return fel(n.fel);

  // Bara inskick som klarat kontrollerna räknas mot gränsen per minut
  const stopp = await takt(req);
  if (stopp) return stopp;

  const [forst] = await redis([['SET', K.runda(id), '1', 'EX', '3600', 'NX']]);
  if (forst !== 'OK') return fel('Den här rundan är redan sparad.', 409);

  const d = datum();
  const dagKey = K.dag(d);
  const [chAlla, chDag] = await redis([
    ['ZADD', K.alla, 'GT', 'CH', String(poang), n.key],
    ['ZADD', dagKey, 'GT', 'CH', String(poang), n.key],
    ['EXPIRE', dagKey, String(3 * 86400)],
    ['HSET', K.namn, n.key, n.namn],
  ]);

  let nyckel = null;
  const cmds = [];
  if (chAlla) cmds.push(['HSET', K.datum, n.key, d]);
  if (chAlla || chDag) {
    nyckel = b64u(crypto.getRandomValues(new Uint8Array(18)));
    cmds.push(['HSET', K.agare, n.key, await hmac('agare:' + nyckel)]);
  }
  cmds.push(
    ['ZREMRANGEBYRANK', K.alla, '0', String(-(BEHALL + 1))],
    ['ZREMRANGEBYRANK', dagKey, '0', String(-(BEHALL + 1))],
    ['ZREVRANK', K.alla, n.key],
    ['ZREVRANK', dagKey, n.key],
    ['ZSCORE', dagKey, n.key],
  );
  const r = await redis(cmds);
  const [rankAlla, rankDag, bastaDag] = r.slice(-3);
  await stada().catch((e) => console.error('städning', e));

  return json({
    ok: true,
    namn: n.namn,
    key: n.key,
    forbattrad: Boolean(chAlla || chDag),
    platsAlla: rankAlla === null ? null : rankAlla + 1,
    platsIdag: rankDag === null ? null : rankDag + 1,
    bastaIdag: bastaDag === null ? null : Number(bastaDag) / 100,
    nyckel,
  });
}

// Körs högst en gång per dygn, i samband med att någon sparar ett resultat.
async function stada() {
  const idag = datum();
  const [forst] = await redis([['SET', K.stadat(idag), '1', 'EX', String(2 * 86400), 'NX']]);
  if (forst !== 'OK') return 0;
  const grans = datum(Date.now() - SPARA_DAGAR * 86400000);
  const igar = datum(Date.now() - 86400000);
  const [datumAlla, namnKeys] = await redis([['HGETALL', K.datum], ['HKEYS', K.namn]]);
  const gamla = new Set();
  for (let i = 0; i < (datumAlla || []).length; i += 2) if (datumAlla[i + 1] < grans) gamla.add(datumAlla[i]);
  const keys = [...new Set([...(namnKeys || []), ...gamla])];
  if (!keys.length) return 0;
  const finns = await redis(keys.flatMap((k) => [['ZSCORE', K.alla, k], ['ZSCORE', K.dag(idag), k], ['ZSCORE', K.dag(igar), k]]));
  const cmds = [];
  let raderade = 0;
  keys.forEach((k, i) => {
    const iAlla = finns[i * 3] !== null && !gamla.has(k);
    const iDag = finns[i * 3 + 1] !== null || finns[i * 3 + 2] !== null;
    if (gamla.has(k)) cmds.push(['ZREM', K.alla, k], ['HDEL', K.datum, k]);
    // Namnet behövs så länge det står på någon lista; annars tas allt om det bort
    if (!iAlla && !iDag) { cmds.push(['HDEL', K.namn, k], ['HDEL', K.datum, k], ['HDEL', K.agare, k]); raderade++; }
  });
  if (cmds.length) await redis(cmds);
  return raderade;
}

async function taBortNamn(key) {
  const igar = datum(Date.now() - 86400000);
  await redis([
    ['ZREM', K.alla, key],
    ['ZREM', K.dag(datum()), key],
    ['ZREM', K.dag(igar), key],
    ['HDEL', K.namn, key],
    ['HDEL', K.datum, key],
    ['HDEL', K.agare, key],
    ['SREM', K.anmalda, key],
  ]);
}

async function taBort(body) {
  const key = String(body.namn || '').toLocaleLowerCase('sv');
  if (!key || typeof body.nyckel !== 'string') return fel('Det namnet kan du inte ta bort härifrån. Använd Anmäl.');
  const [sparad] = await redis([['HGET', K.agare, key]]);
  if (!sparad || !lika(sparad, await hmac('agare:' + body.nyckel))) return fel('Det namnet kan du inte ta bort härifrån. Använd Anmäl.', 403);
  await taBortNamn(key);
  return json({ ok: true });
}

async function anmal(req, body) {
  const stopp = await takt(req);
  if (stopp) return stopp;
  const key = String(body.namn || '').toLocaleLowerCase('sv').slice(0, 15);
  if (!key) return fel('Inget namn angivet.');
  await redis([['SADD', K.anmalda, key]]);
  return json({ ok: true });
}

function arAdmin(token) {
  const { admin } = env();
  return admin.length >= 16 && lika(String(token || ''), admin);
}

export default async function handler(req) {
  const { url, token, secret } = env();
  if (!url || !token || secret.length < 16) return fel('Topplistan är inte uppsatt än.', 503);

  try {
    if (req.method === 'GET') {
      const q = new URL(req.url).searchParams;
      if (q.has('anmalda')) {
        if (!arAdmin(req.headers.get('x-admin'))) return fel('Ingen behörighet.', 403);
        const [lista] = await redis([['SMEMBERS', K.anmalda]]);
        return json({ anmalda: lista || [] });
      }
      return await hamta();
    }
    if (req.method !== 'POST') return fel('Metoden stöds inte.', 405);

    const body = await req.json().catch(() => ({}));
    switch (body.typ) {
      case 'start': return await start();
      case 'spara': return await spara(req, body);
      case 'ta-bort': return await taBort(body);
      case 'anmal': return await anmal(req, body);
      case 'admin-ta-bort':
        if (!arAdmin(req.headers.get('x-admin'))) return fel('Ingen behörighet.', 403);
        await taBortNamn(String(body.namn || '').toLocaleLowerCase('sv'));
        return json({ ok: true });
      default: return fel('Okänd åtgärd.');
    }
  } catch (err) {
    console.error(err);
    return fel('Något gick fel med topplistan. Försök igen.', 500);
  }
}
