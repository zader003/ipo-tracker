// Gemensam fysik för Yr i bollen. Sidan (index.html) och servern (api/topplista.js) använder
// samma fil, så att servern kan räkna om en runda från huvudets rörelser och få exakt samma
// resultat som spelaren såg.
//
// Allt räknas i fasta steg om 1/60 sekund. Rörelsen i varje steg är ett heltal i tiondels
// grader, och bara vanliga räknesätt används (ingen sinus eller exponent), så att alla
// webbläsare och servern räknar likadant ner på sista decimalen.
//
// Filen är ett vanligt skript, så att sidan fungerar även när den öppnas direkt från disk.
// Den lägger allt i globalThis.YrFysik.
(function (g) {
  'use strict';

  const VERSION = 2;            // höj när reglerna ändras, så avvisar servern rundor från en gammal sida
  const STEG = 60;              // steg per sekund
  const MAXV = 2600;            // högsta fart, grader per sekund
  const TAK = Math.floor(MAXV / STEG * 10);   // 433 tiondels grader per steg
  const LANGD = { rekord: 10 * STEG, lagom: 30 * STEG };
  const MAL_STEG = 15 * STEG;   // Pricka: högst 15 sekunder per mål
  const PAUS_STEG = 84;         // Pricka: 1,4 sekunder mellan målen
  const PRICKA_MAX = 3 * (MAL_STEG + PAUS_STEG);

  // Farten är ett glidande medelvärde av rörelsen, i tiondels grader per steg.
  // Det jämnar ut ryck från musen eller fingret.
  const fart = (s, x) => s * 0.85 + Math.abs(x) * 0.15;

  // Yrseln i procent.
  // Pricka och Lagom yr har en lugn kurva som går att styra: omkring 6 procentenheter per varv och sekund.
  // I Rekord och när man snurrar fritt drar mätaren mot en nivå som farten bestämmer, 30 procent per
  // varv och sekund. Den stiger med halva avståndet dit per sekund och sjunker med 0,3 av det, så
  // 100 % kräver omkring 3,5 varv per sekund i sex sekunder, och mätaren sjunker när man saktar ner.
  // Resultatet i Rekord räknas i varv och beror inte på mätaren.
  function matare(d, s, mjuk, lugna) {
    const rps = s / 60;   // tiondels grader per steg till varv per sekund
    let x;
    if (mjuk) x = d + (rps * 6 - (rps < 0.3 ? 7 : 1.5)) / STEG;
    else {
      const mal = rps < 0.3 ? 0 : rps * 30;
      x = d + (mal - d) * (mal > d ? 0.5 : 0.3) / STEG - (lugna ? 18 / STEG : 0);
    }
    return x < 0 ? 0 : x > 100 ? 100 : x;
  }

  // Slumptal från ett frö (mulberry32). Samma frö ger samma mål och samma band överallt.
  function slump(fro) {
    let a = fro >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // Fröet tas från rundans biljett från servern (FNV-1a av rundans id)
  function fro(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  // Bandet i Lagom yr: en lugn slinga mellan 22 och 78 %. Var fjärde sekund väljs ett nytt
  // mittläge 8–18 procentenheter bort, och bandet glider dit. Det rör sig högst knappt
  // 7 procentenheter per sekund. I lugnt läge står det still på 50.
  function bana(f, still) {
    if (still) return () => 50;
    const r = slump(f ^ 0x9e3779b9);
    const k = [50];
    for (let i = 0; i < 9; i++) {
      let dx = 8 + r() * 10;
      if (r() < 0.5) dx = -dx;
      let n = k[i] + dx;
      if (n < 22 || n > 78) n = k[i] - dx;
      k.push(n);
    }
    return (n) => {
      const j = Math.floor(n / 240), f = (n - j * 240) / 240, e = f * f * (3 - 2 * f);
      return k[j] + (k[j + 1] - k[j]) * e;
    };
  }

  // Ett nytt mål i Pricka ligger mellan 25 och 85 och minst 15 procentenheter från mätaren
  function valj(R) {
    let m;
    do { m = 25 + Math.floor(R.rng() * 61); } while (Math.abs(m - R.d) < 15);
    return m;
  }

  // En runda. Pricka och Lagom yr börjar alltid på 0 % yrsel.
  function runda(lage, f, opt) {
    opt = opt || {};
    const R = { lage, n: 0, d: lage === 'rekord' ? opt.d || 0 : 0, s: lage === 'rekord' ? opt.s || 0 : 0,
      summa: 0, klar: false, spar: [], stopp: [] };
    if (lage === 'pricka') {
      R.rng = slump(f); R.mal = []; R.res = []; R.fas = 'mal'; R.t = 0;
      R.mal.push(valj(R));
    } else if (lage === 'lagom') {
      R.bana = bana(f, opt.still); R.inne = 0; R.c = R.bana(0); R.i = null;
    }
    return R;
  }

  // Ett steg framåt. x är rörelsen i tiondels grader, stopp är sant när spelaren trycker Stopp i Pricka.
  // Svarar med det som hände, så att sidan kan visa det: { typ: 'stopp' | 'mal' } eller null.
  function steg(R, x, stopp) {
    if (R.klar) return null;
    const i = R.n++;
    R.spar.push(x);
    R.summa += Math.abs(x);
    R.s = fart(R.s, x);
    R.d = matare(R.d, R.s, R.lage !== 'rekord', false);
    let h = null;
    if (R.lage === 'rekord') {
      if (R.n >= LANGD.rekord) R.klar = true;
    } else if (R.lage === 'lagom') {
      R.c = R.bana(i);
      R.i = Math.abs(R.d - R.c) <= 10;
      if (R.i) R.inne++;
      if (R.n >= LANGD.lagom) R.klar = true;
    } else {
      R.t++;
      if (R.fas === 'mal') {
        if (stopp || R.t >= MAL_STEG) {
          const mal = R.mal[R.mal.length - 1];
          const val = Math.round(R.d * 10) / 10;
          const diff = Math.round(Math.abs(val - mal) * 10) / 10;
          R.res.push({ mal, val, diff });
          if (stopp) R.stopp.push(i);
          R.fas = 'paus'; R.t = 0;
          h = { typ: 'stopp', mal, val, diff, auto: !stopp };
        }
      } else if (R.t >= PAUS_STEG) {
        R.t = 0;
        if (R.res.length >= 3) R.klar = true;
        else { R.fas = 'mal'; const m = valj(R); R.mal.push(m); h = { typ: 'mal', mal: m }; }
      }
    }
    return h;
  }

  // Varv med en decimal i Rekord, sekunder i bandet i Lagom yr, sammanlagt avstånd i Pricka
  function resultat(R) {
    if (R.lage === 'rekord') return Math.floor(R.summa / 360) / 10;
    if (R.lage === 'lagom') return Math.round(R.inne / 6) / 10;
    return Math.round(R.res.reduce((a, x) => a + x.diff, 0) * 10) / 10;
  }

  // Servern spelar om rundan. Varje steg får vara högst taket, och spåret ska vara precis så
  // långt som rundan: 600 steg i Rekord, 1800 i Lagom yr och tills tredje målet är klart i Pricka.
  function kontrollera(lage, f, spar, stopp) {
    const max = lage === 'pricka' ? PRICKA_MAX : LANGD[lage];
    if (!max) return { fel: 'läge' };
    if (!Array.isArray(spar) || spar.length > max || (lage !== 'pricka' && spar.length !== max)) return { fel: 'längd' };
    if (stopp != null && (!Array.isArray(stopp) || stopp.length > 3 || !stopp.every(Number.isInteger))) return { fel: 'stopp' };
    const st = new Set(stopp || []);
    const R = runda(lage, f);
    for (let i = 0; i < spar.length; i++) {
      const x = spar[i];
      if (!Number.isInteger(x) || x > TAK || x < -TAK) return { fel: 'hopp' };
      if (R.klar) return { fel: 'längd' };
      steg(R, x, st.has(i));
    }
    if (!R.klar) return { fel: 'längd' };
    return { v: resultat(R), R };
  }

  // Människor rör sig ryckigt. En jämn fart i minst två sekunder, som inte heller saktar in
  // som när man släpper huvudet, ser ut som ett skript. Sådana rundor döljs tills ägaren har
  // tittat på dem, i stället för att avvisas, så att ingen straffas av misstag.
  function misstankt(spar) {
    let run = 0, start = 0;
    for (let i = 1; i < spar.length; i++) {
      const a = spar[i], b = spar[i - 1], aa = Math.abs(a), bb = Math.abs(b);
      if (aa >= 6 && aa < TAK && bb >= 6 && bb < TAK && (a > 0) === (b > 0) && Math.abs(a - b) <= 2) {
        if (run === 0) start = bb;
        run++;
        if (run >= 2 * STEG && aa > start * 0.6) return true;
      } else run = 0;
    }
    return false;
  }

  g.YrFysik = { VERSION, STEG, MAXV, TAK, LANGD, MAL_STEG, PAUS_STEG, PRICKA_MAX,
    fart, matare, slump, fro, bana, runda, steg, resultat, kontrollera, misstankt };
})(globalThis);
