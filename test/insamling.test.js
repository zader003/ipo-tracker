import { test } from 'node:test';
import assert from 'node:assert/strict';

import { classifyTitle, issueTypeLabel, isThirdPartyPublisher } from '../lib/classify.js';
import { decodeEntities, extractArticleText, htmlToText } from '../lib/text.js';
import { parseMfnList } from '../lib/sources/mfn.js';
import { companyFromCisionPage, parseCisionRss } from '../lib/sources/cision.js';
import { selectCandidates, stripTitlePrefix } from '../lib/pipeline.js';
import { stockholmToIso } from '../lib/time.js';

test('klassar typ och händelse utifrån rubriken', () => {
  assert.deepEqual(classifyTitle('Xsprays företrädesemission övertecknad, tillförs totalt cirka 151 MSEK'), {
    relevant: true, issueType: 'foretradesemission', eventType: 'utfall', language: 'sv',
  });
  assert.equal(classifyTitle('Observit AB (publ) genomför en riktad nyemission om 15 MSEK').issueType, 'riktad_emission');
  assert.equal(classifyTitle('IBT offentliggör informationsdokument avseende företrädesemission').eventType, 'dokument');
  assert.equal(classifyTitle('Annexin genomför riktad nyemission av units om initialt 16 MSEK').issueType, 'unitemission');
  assert.equal(classifyTitle('Vertiseit erhåller villkorat godkännande för notering på Nasdaq Stockholm').issueType, 'ipo');
  assert.equal(classifyTitle('Prostatype Genomics meddelar fastställd teckningskurs med stöd av TO7').issueType, 'teckningsoptioner');
});

test('släpper återköp, kommentarer och falska träffar', () => {
  assert.equal(classifyTitle('Avanza har genomfört återköp av teckningsoptioner mot betalning i nyemitterade aktier').relevant, false);
  assert.equal(classifyTitle('Analyst Group kommenterar utfallet i AcuCorts företrädesemission').relevant, false);
  assert.equal(classifyTitle('Freetrailer delivers 16.1% growth in rentals and passes 8,500 rental units').relevant, false);
  assert.equal(classifyTitle('Company raises revenue guidance to 20 percent').relevant, false);
  assert.equal(isThirdPartyPublisher('Nyemissioner.se'), true);
  assert.equal(isThirdPartyPublisher('Xspray Pharma AB'), false);
});

test('visar typer med svenska namn, även för äldre rader', () => {
  assert.equal(issueTypeLabel('foretradesemission'), 'Företrädesemission');
  assert.equal(issueTypeLabel('Foretradesemission'), 'Företrädesemission');
  assert.equal(issueTypeLabel(null), 'Emission');
});

test('gör om HTML till text och plockar ut artikeln', () => {
  assert.equal(decodeEntities('f&#246;retr&#228;desemission &amp; &ouml;vrigt'), 'företrädesemission & övrigt');
  const html = '<nav>Meny</nav><article><h1>Rubrik</h1><p>Teckningskurs:&nbsp;1,05 kr</p><script>x()</script></article><footer>Fot</footer>';
  assert.equal(extractArticleText(html), 'Rubrik\nTeckningskurs: 1,05 kr');
  assert.equal(htmlToText('<p>a</p><p>b</p>'), 'a\nb');
});

test('räknar om svensk tid till UTC, även vid sommartid', () => {
  assert.equal(stockholmToIso('2026-12-02', '15:36:00'), '2026-12-02T14:36:00.000Z');
  assert.equal(stockholmToIso('2026-06-15', '08:00:00'), '2026-06-15T06:00:00.000Z');
  assert.equal(stockholmToIso('felaktigt', '08:00:00'), null);
});

test('läser MFN:s HTML-lista', () => {
  const html = `
    <div class="short-item compressible " id="abc-123" onclick="goToNewsItem(event, '/a/bolaget/rubrik')">
      <span class="compressed-date">2026-12-02</span>
      <span class="compressed-time">15:36:00</span>
      <a class="title-link author-link author-preview" href="/all/a/bolaget" author="bolaget">Bolaget AB</a>
      <a class="title-link item-link" href="/a/bolaget/rubrik" title="Bolaget offentliggör f&#246;retr&#228;desemission" >x</a>
    </div>`;
  assert.deepEqual(parseMfnList(html), [{
    source: 'mfn',
    externalId: 'mfn:abc-123',
    url: 'https://www.mfn.se/a/bolaget/rubrik',
    company: 'Bolaget AB',
    title: 'Bolaget offentliggör företrädesemission',
    publishedAt: '2026-12-02T14:36:00.000Z',
  }]);
});

test('läser Cisions RSS-flöde och bolagsnamnet på sidan', () => {
  const xml = `<rss><channel><item><title>GreenMerc AB offentliggör memorandum inför företrädesemission</title>
    <link>https://news.cision.com/se/greenmerc-ab--publ-/r/greenmerc-ab-offentliggor,c4433097</link>
    <guid isPermaLink="false">cision5473861</guid>
    <description><![CDATA[Stockholm, 4 december 2026 | Teckningskurs: 1,05 kronor per aktie.]]></description>
    <pubDate>Fri, 04 Dec 2026 12:39:00 GMT</pubDate></item></channel></rss>`;
  const [item] = parseCisionRss(xml);
  assert.equal(item.externalId, 'cision:cision5473861');
  assert.equal(item.company, 'Greenmerc Ab (publ)');
  assert.equal(item.publishedAt, '2026-12-04T12:39:00.000Z');
  assert.match(item.preamble, /Teckningskurs: 1,05 kronor/);
  assert.equal(companyFromCisionPage('<a class="breadcrumb-text" title="GreenMerc AB (publ)" href="/se/x">'), 'GreenMerc AB (publ)');
});

test('slår ihop dubbletter mellan källor och språk', () => {
  const items = [
    { source: 'mfn', company: 'GreenMerc', title: 'GreenMerc AB (publ): GreenMerc AB offentliggör investeringsmemorandum inför företrädesemission', publishedAt: '2026-12-04T11:39:00.000Z', url: 'https://www.mfn.se/1' },
    { source: 'cision', company: 'Greenmerc Ab (publ)', title: 'GreenMerc AB offentliggör investeringsmemorandum inför företrädesemission', publishedAt: '2026-12-04T12:39:00.000Z', url: 'https://news.cision.com/1' },
    { source: 'mfn', company: 'Annexin', title: 'Annexin genomför riktad nyemission av units om initialt 16 MSEK', publishedAt: '2026-12-02T07:00:00.000Z', url: 'https://www.mfn.se/2' },
    { source: 'mfn', company: 'Annexin', title: 'Annexin carries out a directed issue of units raising initially SEK 16 million', publishedAt: '2026-12-02T07:00:00.000Z', url: 'https://www.mfn.se/3' },
    { source: 'mfn', company: 'Nyemissioner.se', title: 'Läs om MediTuner som genomför en IPO på NGM', publishedAt: '2026-12-01T07:00:00.000Z', url: 'https://www.mfn.se/4' },
  ];
  const selected = selectCandidates(items);
  assert.deepEqual(selected.map((item) => item.url), ['https://www.mfn.se/1', 'https://www.mfn.se/2']);
  assert.equal(stripTitlePrefix('Minesto AB: Minesto offentliggör informationsdokument'), 'Minesto offentliggör informationsdokument');
  assert.equal(stripTitlePrefix('Kort: rubrik'), 'Kort: rubrik');
});
