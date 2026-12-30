// Utmaningslänkar: yr.nu/u/r166 (16,6 varv). Chattappar hämtar den här sidan och får en förhandsbild med resultatet.
// Den som trycker på länken skickas direkt vidare till spelet. Namnet på den som utmanar står efter # i länken.
// Den delen av en adress skickar webbläsaren aldrig till servern, så här syns inget namn och inget sparas.
export const config = { runtime: 'edge' };

const TAK = 722; // högsta möjliga resultat gånger tio

export default function handler(req) {
  const url = new URL(req.url);
  const m = /(?:^|\/)r(\d{1,3})\/?$/.exec(url.searchParams.get('r') || url.pathname);
  const n = m ? Number(m[1]) : 0;
  if (!(n > 0 && n <= TAK)) return new Response(null, { status: 302, headers: { Location: '/', 'Cache-Control': 'public, max-age=300' } });
  const varv = `${Math.floor(n / 10)},${n % 10}`;
  const mal = `/#utmaning-${n}`;
  const titel = `${varv} varv på 10 sekunder. Kan du slå det?`;
  const html = `<!DOCTYPE html>
<html lang="sv">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${titel}</title>
<meta name="robots" content="noindex">
<meta name="description" content="Ta tag i huvudet och snurra tills du blir yr i bollen.">
<meta property="og:site_name" content="Yr i bollen">
<meta property="og:locale" content="sv_SE">
<meta property="og:type" content="website">
<meta property="og:url" content="https://yr.nu/u/r${n}">
<meta property="og:title" content="${titel}">
<meta property="og:description" content="Ta tag i huvudet och snurra tills du blir yr i bollen.">
<meta property="og:image" content="https://yr.nu/utmaning/${Math.floor(n / 10)}.png">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Ett yrt huvud på ett tivoli och texten ${Math.floor(n / 10)}+ varv på 10 sekunder.">
<meta name="twitter:card" content="summary_large_image">
<script>
// Namnet får bara innehålla bokstäver och siffror, samma regel som i spelet
var h=location.hash.slice(1);location.replace('${mal}'+(/^[A-Za-z0-9]{1,90}$/.test(h)?'-'+h:''));
</script>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#ffd23f;color:#1d1222;font:800 1.25rem/1.4 system-ui,sans-serif}a{color:inherit}</style>
</head>
<body><p>${titel} <a href="${mal}">Anta utmaningen</a></p></body>
</html>`;
  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=86400',
      'Referrer-Policy': 'no-referrer',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
