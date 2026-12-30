// Ritar förhandsbilderna till delade länkar ur spelets egen scen, så att de alltid ser ut som sidan:
//   dela-4.png          för länkar till yr.nu
//   utmaning/0–72.png   för utmaningslänkar, en bild per helt varv (api/u.js väljer bild)
//   skarmbild-1–3.png   för installationsrutan i manifest.webmanifest
// Kör från mappen yr-nu:  node logga/rita-forhandsbilder.mjs [dela|utmaning|skarmbild] [antal varv]
// Kräver Node 22, Google Chrome och Python med Pillow (Pillow gör filerna mindre). Behövs bara när scenen har ändrats.
// Byt namn på dela-4.png när den ändras, både här och i index.html, annars visar chattapparna den gamla bilden ur sitt minne.
import {spawn, execFileSync} from 'node:child_process';
import {mkdtempSync, rmSync, readFileSync, writeFileSync, mkdirSync, existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import http from 'node:http';
import path from 'node:path';

const ROT = path.resolve(import.meta.dirname, '..');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const VAL = process.argv[2];
const sov = (ms) => new Promise((r) => setTimeout(r, ms));

// En krok i en tillfällig kopia av sidan: ställ in huvud och yrsel och få scenen som bild
const KROK = `window.__scen=(huvud,yrsel,hatt)=>{document.documentElement.dataset.huvud=huvud;hats.pa=hatt||null;hats.troja=null;applyLook();rec=0;mode='rekord';showMode();
  rort=true;demo.t=-1;$('#hint').hidden=true;d=yrsel;vel=0;ang=angPrev=-9;gladT=0;mouthKey='';t=1.3;mv.kvall=-1e9;quiet=true;popT=-1;rita(performance.now(),0,0,yrsel/100,0,false,0,null);
  return scenSvg('-28 26 1143 600',1200,630)};`;
const MARKE = 'requestAnimationFrame(frame);\nshowMode();';
const TYP = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png'};
const server = http.createServer((q, s) => {
  const p = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = path.join(ROT, p === '/' ? 'index.html' : path.normalize(p));
  if (!f.startsWith(ROT) || !existsSync(f)) { s.writeHead(404); s.end(); return; }
  let data = readFileSync(f);
  if (p === '/') {
    const html = data.toString();
    if (!html.includes(MARKE)) throw new Error('Hittar inte platsen för kroken i index.html');
    data = html.replace(MARKE, KROK + MARKE);
  }
  s.writeHead(200, {'Content-Type': TYP[path.extname(f)] || 'application/octet-stream'}); s.end(data);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const URL0 = `http://127.0.0.1:${server.address().port}/`;

const profil = mkdtempSync(path.join(tmpdir(), 'yr-bilder-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profil}`, '--no-first-run', '--hide-scrollbars', '--mute-audio', 'about:blank'], {stdio: ['ignore', 'ignore', 'pipe']});
const ws = new WebSocket(await new Promise((ok, nej) => {
  let ut = ''; chrome.stderr.on('data', (d) => { ut += d; const m = /ws:\/\/\S+/.exec(ut); if (m) ok(m[0]); }); chrome.on('exit', () => nej(new Error('Chrome startade inte')));
}));
await new Promise((r) => { ws.onopen = r; });
let nr = 0; const vantar = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data), v = vantar.get(d.id); if (v) { vantar.delete(d.id); d.error ? v[1](new Error(d.error.message)) : v[0](d.result); } };
const skicka = (method, params = {}, sessionId) => new Promise((a, b) => { vantar.set(++nr, [a, b]); ws.send(JSON.stringify({id: nr, method, params, sessionId})); });

async function sida(w, h, skala, mobil, lager = {}) {
  const {targetId} = await skicka('Target.createTarget', {url: 'about:blank'});
  const {sessionId: s} = await skicka('Target.attachToTarget', {targetId, flatten: true});
  const c = (m, p) => skicka(m, p, s);
  await c('Page.enable');
  await c('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: skala, mobile: mobil});
  await c('Emulation.setEmulatedMedia', {features: [{name: 'prefers-color-scheme', value: 'light'}, {name: 'prefers-reduced-motion', value: 'reduce'}]});
  await c('Page.addScriptToEvaluateOnNewDocument', {source: `localStorage.clear();const L=${JSON.stringify(lager)};for(const k in L)localStorage.setItem(k,L[k])`});
  await c('Page.navigate', {url: URL0});
  const ev = async (e) => { const r = await c('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  for (let i = 0; i < 100 && !(await ev('!!window.__scen').catch(() => false)); i++) await sov(50);
  await ev(`document.fonts.load('400 90px Shrikhand').then(()=>document.fonts.load('800 40px Nunito')).then(()=>1)`);
  await sov(400);
  return {ev, async bild(fil) { const r = await c('Page.captureScreenshot', {format: 'png'}); writeFileSync(path.join(ROT, fil), Buffer.from(r.data, 'base64')); FILER.push(fil); }};
}
const FILER = [];
const skylt = (rad1, rad2, stor) => `<div style="position:absolute;right:52px;top:150px;width:596px;box-sizing:border-box;padding:30px 24px 36px;background:#fff2bd;border:8px solid #1d1222;border-radius:44px;box-shadow:13px 13px 0 #1d1222;text-align:center;color:#1d1222">
  <div style="font:400 ${stor}px/1.12 Shrikhand,serif;white-space:nowrap">${rad1}</div><div style="font:800 36px/1.3 Nunito,sans-serif;margin-top:8px">${rad2}</div></div>
  <div style="position:absolute;right:260px;top:478px;background:#1d1222;color:#fff1cc;font:400 46px/1 Shrikhand,serif;border-radius:40px;padding:17px 40px 15px">yr.nu</div>`;

try {
  const p = VAL === 'skarmbild' ? null : await sida(1200, 630, 1, false);
  const rita = async (fil, huvud, yrsel, a, b, stor) => {
    await p.ev(`(()=>{const s=window.__scen(${JSON.stringify(huvud)},${yrsel}),r=document.querySelector('#__ruta')||document.body.appendChild(Object.assign(document.createElement('div'),{id:'__ruta'}));
      r.style.cssText='position:fixed;inset:0;z-index:99;overflow:hidden;background:#1c1030';r.innerHTML='<img width=1200 height=630 style="display:block">'+${JSON.stringify(skylt(a, b, stor))};
      const i=r.firstChild;i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);return i.decode().then(()=>new Promise(k=>requestAnimationFrame(()=>requestAnimationFrame(()=>k(1)))))})()`);
    await p.bild(fil);
  };
  if (!VAL || VAL === 'dela') await rita('dela-4.png', 'hallon', 74, 'Yr i bollen', 'Hur yr kan du göra det?', 96);
  if (!VAL || VAL === 'utmaning') {
    mkdirSync(path.join(ROT, 'utmaning'), {recursive: true});
    const H = ['hallon', 'apelsin', 'paron', 'plommon'];
    // Yrseln på bilden är bara stämning: fler varv ger ett yrare huvud
    for (let v = 0; v <= 72; v++) if (!process.argv[3] || Number(process.argv[3]) === v) await rita(`utmaning/${v}.png`, H[v % 4], Math.min(100, 34 + v * 1.25), v ? `${v}+ varv` : 'Knappt 1 varv', 'på 10 sekunder.<br>Kan du slå det?', v ? 108 : 70);
  }
  if (!VAL || VAL === 'skarmbild') {
    const lager = {'yr-huvud': '"hallon"', 'yr-dragit': '1', 'yr-basta': '31.4', 'yr-arskort': String(new Date().getFullYear()), 'yr-hattar': JSON.stringify({har: ['mossa', 'keps', 'propeller', 'party', 'basker', 'rosa'], pa: 'party', troja: 'rosa'}), 'yr-stat': JSON.stringify({dagar: 4, sista: '', med: 90, mot: 40, lagen: ['rekord'], kort: []})};
    const t = await sida(390, 844, 2, true, lager); await t.bild('skarmbild-1.png');
    await t.ev(`document.querySelector('.hylla').scrollIntoView({behavior:'instant'});scrollBy(0,-14);1`); await sov(300); await t.bild('skarmbild-2.png');
    const b = await sida(1280, 800, 1, false, lager); await b.bild('skarmbild-3.png');
  }
} finally { ws.close(); chrome.kill(); server.close(); await sov(300); rmSync(profil, {recursive: true, force: true}); }
// Platta färger klarar sig med 128 nyanser, och filerna blir en bråkdel så stora
execFileSync('python3', ['-c', 'import sys\nfrom PIL import Image\nfor f in sys.argv[1:]:\n    Image.open(f).convert("RGB").quantize(128, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(f, optimize=True)', ...FILER.map((f) => path.join(ROT, f))]);
console.log(FILER.length + ' bilder ritade');
