// Topplistor för yr.nu: Rekord (flest varv på 10 sekunder), Pricka (minst sammanlagt avstånd
// till tre mål) och Lagom yr (flest sekunder i bandet av 30).
// Körs som en Vercel-funktion och sparar i Upstash Redis via dess REST-API.
//
// Sidan skickar inte ett färdigt resultat utan huvudets rörelse steg för steg. Servern spelar
// om rundan med samma fysik som sidan (../fysik.js) och räknar själv fram resultatet.
// Rörelsespåret kontrolleras och kastas direkt; det sparas aldrig.
//
// Miljövariabler (sätts i Vercel):
//   UPSTASH_REDIS_REST_URL och UPSTASH_REDIS_REST_TOKEN
//     (eller KV_REST_API_URL och KV_REST_API_TOKEN, som Vercels Upstash-koppling kan sätta)
//   TOPPLISTA_SECRET  lång slumpad sträng som signerar rundor
//   TOPPLISTA_ADMIN   lång slumpad sträng för ägarens borttagning, anmälningar och granskning
//
// Sparas: förnamn, resultat och datum, och antal rundor per dag. Inga IP-adresser sparas.
// En gång per dygn raderas namn vars rekord på Alla tider är äldre än ett år,
// och namn som inte längre finns på någon lista.

import '../fysik.js';

const F = globalThis.YrFysik;

export const config = { runtime: 'edge' };

const RUNDA_MAX_MS = 30 * 60 * 1000;
const BEHALL = 200;           // så många namn sparas per lista
const VISA = 10;
const PER_MINUT = 6;          // inskick per anonym nyckel och minut
const PER_TIMME = 3000;       // inskick totalt per timme
const SPARA_DAGAR = 365;      // ett namn på Alla tider raderas ett år efter sitt senaste rekord
const GRANSKA_MAX = 100;      // så många misstänkta rundor sparas för ägaren att titta på
const GRANSKA_DAGAR = 30;
const HIST_DAGAR = 3;          // fördelningen av dagens rundor sparas några dagar
const HIST_MINST = 10;         // så många andra rundor krävs innan en andel visas
const RAKNA_DAGAR = 400;       // så länge antalet startade och sparade rundor per månad sparas

// Rekord behåller sina gamla nycklar. I Pricka vinner lägst; poängen sparas som heltal.
const LAGEN = {
  rekord: { alla: 'yr:alla', dag: (d) => 'yr:dag:' + d, datum: 'yr:datum', hogre: true, skala: 100 },
  pricka: { alla: 'yr:pricka:alla', dag: (d) => 'yr:pricka:dag:' + d, datum: 'yr:pricka:datum', hogre: false, skala: 10 },
  lagom: { alla: 'yr:lagom:alla', dag: (d) => 'yr:lagom:dag:' + d, datum: 'yr:lagom:datum', hogre: true, skala: 10 },
};
const LISTOR = Object.entries(LAGEN);

const K = {
  namn: 'yr:namn',
  agare: 'yr:agare',
  anmalda: 'yr:anmalda',
  granska: 'yr:granska',
  runda: (id) => 'yr:runda:' + id,
  takt: (h) => 'yr:takt:' + h,
  timme: (h) => 'yr:timme:' + h,
  stadat: (d) => 'yr:stadat:' + d,
  rakna: (manad) => 'yr:rakna:' + manad,
  klar: (id) => 'yr:klar:' + id,
  hist: (d) => 'yr:hist:' + d,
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
const lasJson = (x) => { try { return JSON.parse(x); } catch { return null; } };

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

// Alla sex listor i två anrop till databasen (tio kommandon).
// Listorna sparas 60 sekunder i Vercels cache, så att de flesta besök inte kostar något i databasen
// och gratisnivån i Upstash räcker även med besökare dygnet runt. Sidan lägger själv in det
// spelaren just sparat eller tagit bort.
async function hamta() {
  const d = datum();
  const r = await redis(LISTOR.flatMap(([, l]) => [l.dag(d), l.alla].map((key) =>
    ['ZRANGE', key, '0', String(VISA - 1), ...(l.hogre ? ['REV'] : []), 'WITHSCORES'])));
  const rader = r.map((flat, i) => {
    const l = LISTOR[i >> 1][1], ut = [];
    for (let j = 0; j < (flat || []).length; j += 2) ut.push({ key: flat[j], v: Number(flat[j + 1]) / l.skala });
    return ut;
  });
  const keys = [...new Set(rader.flat().map((x) => x.key))];
  const extra = keys.length ? await redis([['HMGET', K.namn, ...keys], ...LISTOR.map(([, l]) => ['HMGET', l.datum, ...keys])]) : [];
  const plats = new Map(keys.map((k, i) => [k, i]));
  const namn = (k) => extra[0][plats.get(k)] || k;
  const listor = {};
  LISTOR.forEach(([lage], j) => {
    listor[lage] = {
      idag: rader[j * 2].map((x) => ({ namn: namn(x.key), key: x.key, v: x.v })),
      alla: rader[j * 2 + 1].map((x) => ({ namn: namn(x.key), key: x.key, v: x.v, datum: extra[j + 1][plats.get(x.key)] || '' })),
    };
  });
  // idag och alla på toppnivå är rekordlistan i det gamla formatet, för sidor som inte hunnit laddas om
  const gammal = (x) => ({ ...x, varv: x.v });
  return json({ dag: d, idag: listor.rekord.idag.map(gammal), alla: listor.rekord.alla.map(gammal), listor }, 200,
    { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=60' });
}

// Antal startade och sparade rundor per dag och läge, så att ägaren ser hur många som spelar.
// Bara heltal: inget om spelaren, ingen IP-adress och ingen nyckel följer med. Ett objekt per månad.
const raknaKommandon = (d, falt, lage) => [
  ['HINCRBY', K.rakna(d.slice(0, 7)), `${d}:${falt}:${lage}`, '1'],
  ['EXPIRE', K.rakna(d.slice(0, 7)), String(RAKNA_DAGAR * 86400)],
];

async function rundor() {
  const nu = new Date();
  const forra = datum(Date.UTC(nu.getUTCFullYear(), nu.getUTCMonth() - 1, 15)).slice(0, 7);
  const svar = await redis([['HGETALL', K.rakna(forra)], ['HGETALL', K.rakna(datum().slice(0, 7))]]);
  const dagar = {};
  for (const lista of svar) {
    for (let i = 0; i + 1 < (lista || []).length; i += 2) {
      const [dag, falt, lage] = String(lista[i]).split(':');
      ((dagar[dag] ||= {})[falt] ||= {})[lage] = Number(lista[i + 1]);
    }
  }
  const sorterat = Object.fromEntries(Object.entries(dagar).sort(([a], [b]) => (a < b ? 1 : -1)));
  return json({ forklaring: 'Startade rundor (start), färdiga rekordrundor (klar) och sparade resultat (sparad) per dag och spelläge. Inget om spelarna sparas.', dagar: sorterat }, 200,
    { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=300' });
}

async function start(body) {
  // Sidor som laddades före räkningen skickar inget läge
  const lage = Object.hasOwn(LAGEN, body.lage) ? body.lage : 'okant';
  await redis(raknaKommandon(datum(), 'start', lage)).catch((e) => console.error('räkning', e));
  const id = crypto.randomUUID();
  const t = Date.now();
  const sig = await hmac(`runda:${id}.${t}`);
  return json({ token: `${id}.${t}.${sig}` });
}

// En färdig rekordrunda: hur stor del av dagens andra rundor var långsammare?
// Rundan räknas om precis som när den sparas, så att fördelningen inte går att fylla med påhittade tal.
// Kvar blir bara ett antal per helt varv och dag, till exempel att nio rundor hamnade på 23 varv. Inget namn och inget spår sparas.
async function klar(body) {
  const [id, t, sig] = String(body.token || '').split('.');
  if (!id || !t || !lika(sig, await hmac(`runda:${id}.${t}`))) return fel('Rundan kunde inte kontrolleras.');
  const alder = Date.now() - Number(t);
  if (alder > RUNDA_MAX_MS || body.version !== F.VERSION || !Array.isArray(body.spar)) return fel('Rundan kunde inte kontrolleras.');
  const k = F.kontrollera('rekord', F.fro(id), body.spar);
  if (k.fel || !(alder >= k.R.n * 1000 / F.STEG)) return fel('Rundan kunde inte kontrolleras.');
  if (!(k.v > 0) || F.misstankt(body.spar)) return json({ ok: true, andel: null });
  const [forst] = await redis([['SET', K.klar(id), '1', 'EX', '3600', 'NX']]);
  if (forst !== 'OK') return json({ ok: true, andel: null });

  const d = datum(), hink = Math.floor(k.v);
  const [, , , lista] = await redis([
    ['HINCRBY', K.hist(d), String(hink), '1'],
    ['EXPIRE', K.hist(d), String(HIST_DAGAR * 86400)],
    raknaKommandon(d, 'klar', 'rekord')[0],
    ['HGETALL', K.hist(d)],
  ]);
  let under = 0, alla = -1; // den egna rundan räknas inte med
  for (let i = 0; i + 1 < (lista || []).length; i += 2) {
    alla += Number(lista[i + 1]);
    if (Number(lista[i]) < hink) under += Number(lista[i + 1]);
  }
  // Bara rundor med färre hela varv räknas som slagna, så att andelen aldrig blir för hög
  const andel = alla >= HIST_MINST ? Math.floor(100 * under / alla) : 0;
  return json({ ok: true, andel: andel > 0 ? andel : null });
}

const varvFor = (lage, v) => (lage === 'rekord' ? { varv: v } : {});

async function spara(req, body) {
  const [id, t, sig] = String(body.token || '').split('.');
  if (!id || !t || !lika(sig, await hmac(`runda:${id}.${t}`))) return fel('Rundan kunde inte kontrolleras. Kör en ny runda.');
  const alder = Date.now() - Number(t);
  if (alder > RUNDA_MAX_MS) return fel('Rundan är för gammal. Kör en ny runda.');
  if (body.version !== F.VERSION || !Array.isArray(body.spar)) return fel('Sidan har uppdaterats. Ladda om sidan och kör en ny runda.', 409);
  const lage = Object.hasOwn(LAGEN, body.lage) ? body.lage : null;
  if (!lage) return fel('Okänt läge.');
  const l = LAGEN[lage];

  // Spela om rundan: rörelsen får aldrig gå fortare än spelets tak och spåret ska vara lika långt som rundan
  const k = F.kontrollera(lage, F.fro(id), body.spar, body.stopp);
  if (k.fel) return fel('Rundan kunde inte kontrolleras. Kör en ny runda.');
  if (!(alder >= k.R.n * 1000 / F.STEG)) return fel('Rundan hann inte bli klar. Kör en ny runda.');
  const v = k.v;
  if (lage !== 'pricka' && !(v > 0)) return fel('Det resultatet går inte att spara.');
  const poang = Math.round(v * l.skala);

  const n = kollaNamn(body.namn);
  if (n.fel) return fel(n.fel);

  // Bara inskick som klarat kontrollerna räknas mot gränsen per minut
  const stopp = await takt(req);
  if (stopp) return stopp;

  const [forst] = await redis([['SET', K.runda(id), '1', 'EX', '3600', 'NX']]);
  if (forst !== 'OK') return fel('Den här rundan är redan sparad.', 409);

  const d = datum();

  // En runda som ser ut som ett skript hamnar hos ägaren i stället för på listan
  if (F.misstankt(body.spar)) {
    const post = JSON.stringify({ id: id.slice(0, 8), lage, key: n.key, namn: n.namn, v, datum: d });
    await redis([
      ['LPUSH', K.granska, post],
      ['LTRIM', K.granska, '0', String(GRANSKA_MAX - 1)],
      ['EXPIRE', K.granska, String(GRANSKA_DAGAR * 86400)],
    ]);
    return json({ ok: true, lage, namn: n.namn, key: n.key, v, ...varvFor(lage, v), dold: true, forbattrad: false, platsAlla: null, platsIdag: null, nyckel: null });
  }

  const dagKey = l.dag(d);
  const flagga = l.hogre ? 'GT' : 'LT';
  const [chAlla, chDag] = await redis([
    ['ZADD', l.alla, flagga, 'CH', String(poang), n.key],
    ['ZADD', dagKey, flagga, 'CH', String(poang), n.key],
    ['EXPIRE', dagKey, String(3 * 86400)],
    ['HSET', K.namn, n.key, n.namn],
    ...raknaKommandon(d, 'sparad', lage),
  ]);

  let nyckel = null;
  const cmds = [];
  if (chAlla) cmds.push(['HSET', l.datum, n.key, d]);
  if (chAlla || chDag) {
    nyckel = b64u(crypto.getRandomValues(new Uint8Array(18)));
    cmds.push(['HSET', K.agare, n.key, await hmac('agare:' + nyckel)]);
  }
  const trim = (key) => (l.hogre ? ['ZREMRANGEBYRANK', key, '0', String(-(BEHALL + 1))] : ['ZREMRANGEBYRANK', key, String(BEHALL), '-1']);
  const rank = (key) => [l.hogre ? 'ZREVRANK' : 'ZRANK', key, n.key];
  cmds.push(trim(l.alla), trim(dagKey), rank(l.alla), rank(dagKey), ['ZSCORE', dagKey, n.key]);
  const r = await redis(cmds);
  const [rankAlla, rankDag, bastaDag] = r.slice(-3);
  await stada().catch((e) => console.error('städning', e));

  return json({
    ok: true,
    lage,
    namn: n.namn,
    key: n.key,
    v,
    ...varvFor(lage, v),
    forbattrad: Boolean(chAlla || chDag),
    platsAlla: rankAlla === null ? null : rankAlla + 1,
    platsIdag: rankDag === null ? null : rankDag + 1,
    bastaIdag: bastaDag === null ? null : Number(bastaDag) / l.skala,
    nyckel,
  });
}

// Körs högst en gång per dygn, i samband med att någon sparar ett resultat.
// Hämtar alla listor hela (högst 200 namn var) i stället för att fråga om varje namn.
async function stada() {
  const idag = datum();
  const [forst] = await redis([['SET', K.stadat(idag), '1', 'EX', String(2 * 86400), 'NX']]);
  if (forst !== 'OK') return 0;
  const grans = datum(Date.now() - SPARA_DAGAR * 86400000);
  const igar = datum(Date.now() - 86400000);
  const svar = await redis([
    ['HKEYS', K.namn],
    ['LRANGE', K.granska, '0', '-1'],
    ...LISTOR.flatMap(([, l]) => [['HGETALL', l.datum], ['ZRANGE', l.alla, '0', '-1'], ['ZRANGE', l.dag(idag), '0', '-1'], ['ZRANGE', l.dag(igar), '0', '-1']]),
  ]);
  const alla = new Set(svar[0] || []), kvar = new Set(), cmds = [];
  for (const x of svar[1] || []) { const p = lasJson(x); if (p) kvar.add(p.key); }
  LISTOR.forEach(([, l], j) => {
    const [dat, iAlla, dag1, dag2] = svar.slice(2 + j * 4, 6 + j * 4);
    const gamla = new Set();
    for (let i = 0; i < (dat || []).length; i += 2) if (dat[i + 1] < grans) gamla.add(dat[i]);
    for (const k of gamla) { cmds.push(['ZREM', l.alla, k], ['HDEL', l.datum, k]); alla.add(k); }
    for (const k of iAlla || []) if (!gamla.has(k)) kvar.add(k);
    for (const k of [...(dag1 || []), ...(dag2 || [])]) kvar.add(k);
  });
  // Namnet behövs så länge det står på någon lista; annars tas allt om det bort
  let raderade = 0;
  for (const k of alla) {
    if (kvar.has(k)) continue;
    cmds.push(['HDEL', K.namn, k], ['HDEL', K.agare, k], ...LISTOR.map(([, l]) => ['HDEL', l.datum, k]));
    raderade++;
  }
  if (cmds.length) await redis(cmds);
  return raderade;
}

async function taBortNamn(key) {
  const idag = datum(), igar = datum(Date.now() - 86400000);
  const svar = await redis([
    ...LISTOR.flatMap(([, l]) => [['ZREM', l.alla, key], ['ZREM', l.dag(idag), key], ['ZREM', l.dag(igar), key], ['HDEL', l.datum, key]]),
    ['HDEL', K.namn, key],
    ['HDEL', K.agare, key],
    ['SREM', K.anmalda, key],
    ['LRANGE', K.granska, '0', '-1'],
  ]);
  const bort = (svar[svar.length - 1] || []).filter((x) => lasJson(x)?.key === key);
  if (bort.length) await redis(bort.map((x) => ['LREM', K.granska, '0', x]));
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

// Ägaren släpper in en granskad runda på listorna
async function godkann(body) {
  const [lista] = await redis([['LRANGE', K.granska, '0', '-1']]);
  const rad = (lista || []).find((x) => lasJson(x)?.id === String(body.id || ''));
  if (!rad) return fel('Hittar ingen sådan runda.', 404);
  const p = lasJson(rad), l = LAGEN[p.lage];
  if (!l) return fel('Okänt läge.');
  const flagga = l.hogre ? 'GT' : 'LT', poang = String(Math.round(p.v * l.skala));
  const cmds = [['ZADD', l.alla, flagga, 'CH', poang, p.key], ['HSET', K.namn, p.key, p.namn], ['LREM', K.granska, '0', rad]];
  if (p.datum >= datum(Date.now() - 86400000)) cmds.push(['ZADD', l.dag(p.datum), flagga, poang, p.key], ['EXPIRE', l.dag(p.datum), String(3 * 86400)]);
  const [ch] = await redis(cmds);
  if (ch) await redis([['HSET', l.datum, p.key, p.datum]]);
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
      if (q.has('rundor')) return await rundor();
      if (q.has('anmalda') || q.has('granska')) {
        if (!arAdmin(req.headers.get('x-admin'))) return fel('Ingen behörighet.', 403);
        if (q.has('granska')) {
          const [lista] = await redis([['LRANGE', K.granska, '0', '-1']]);
          return json({ granska: (lista || []).map(lasJson).filter(Boolean) });
        }
        const [lista] = await redis([['SMEMBERS', K.anmalda]]);
        return json({ anmalda: lista || [] });
      }
      return await hamta();
    }
    if (req.method !== 'POST') return fel('Metoden stöds inte.', 405);

    const body = await req.json().catch(() => ({}));
    switch (body.typ) {
      case 'start': return await start(body);
      case 'klar': return await klar(body);
      case 'spara': return await spara(req, body);
      case 'ta-bort': return await taBort(body);
      case 'anmal': return await anmal(req, body);
      case 'admin-ta-bort':
        if (!arAdmin(req.headers.get('x-admin'))) return fel('Ingen behörighet.', 403);
        await taBortNamn(String(body.namn || '').toLocaleLowerCase('sv'));
        return json({ ok: true });
      case 'admin-godkann':
        if (!arAdmin(req.headers.get('x-admin'))) return fel('Ingen behörighet.', 403);
        return await godkann(body);
      default: return fel('Okänd åtgärd.');
    }
  } catch (err) {
    console.error(err);
    return fel('Något gick fel med topplistan. Försök igen.', 500);
  }
}
