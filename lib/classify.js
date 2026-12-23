// Klassar pressmeddelanden utifrån rubriken: är det en emission, vilken typ och vilken sorts händelse?
// Rubriken räcker för urvalet; villkoren läses sedan ur hela texten.

export const ISSUE_TYPE_LABELS = {
  foretradesemission: 'Företrädesemission',
  riktad_emission: 'Riktad emission',
  unitemission: 'Unitemission',
  teckningsoptioner: 'Teckningsoptioner',
  ipo: 'Börsnotering',
  emission: 'Emission',
};

export const EVENT_TYPE_LABELS = {
  villkor: 'Beslut och villkor',
  dokument: 'Prospekt eller informationsdokument',
  utfall: 'Utfall',
  paminnelse: 'Påminnelse',
  ovrigt: 'Övrigt',
};

const EXCLUDE = /återköp|repurchase|buy-?back|own shares|egna aktier|omien osakkeiden|tilbagekøb|tilbakekjøp|utdelning|dividend|kommenterar|comments on|intervju|interview|läs om|webbinar|webinar|podcast|innehavet|portföljbolag|portfolio company/;

// Medier, analyshus och liknande som skriver om andras emissioner. Deras pressmeddelanden är inte bolagens egna besked.
const THIRD_PARTY_PUBLISHERS = /nyemissioner\.se|analyst group|kalqyl|market focus|redeye|analysguiden|aktiespararna|introduce|finwire|börsvärlden|penser access|emissionsguiden/i;

// Marknadsplatser som meddelar andra bolags noteringar. Bolagsnamnet tas då ur texten.
const MARKETPLACE_PUBLISHERS = /nordic growth market|\bngm\b|spotlight stock market|nasdaq/i;

export function isThirdPartyPublisher(company) {
  return THIRD_PARTY_PUBLISHERS.test(String(company ?? ''));
}

export function isMarketplacePublisher(company) {
  return MARKETPLACE_PUBLISHERS.test(String(company ?? ''));
}

const ISSUE_PATTERNS = [
  ['unitemission', /unitemission|uniträtt|unit issue|unit rights|(emission|issue|teckna|subscribe)[^.]{0,40}\bunits?\b|\bunits?\b[^.]{0,40}(emission|issue)/],
  ['foretradesemission', /företrädes|rights issue|teckningsrätter|subscription rights/],
  ['riktad_emission', /riktad|directed (share |new share )?issue|private placement|accelererad bookbuilding|accelerated bookbuilding/],
  ['teckningsoptioner', /teckningsoption|optionsinlösen|warrant|lösenperiod|exercise period/],
  ['ipo', /börsnotering|notering(en)? (av|på)|planerad notering|avser att notera|listing on|\bipo\b|första handelsdag|first day of trading|intention to float|erbjudandet inför notering/],
  ['emission', /nyemission|emission|share issue|new shares|nyemitterade|kapitalanskaffning|capital raise|capital raising/],
];

const EVENT_PATTERNS = [
  ['utfall', /utfall|outcome|result|övertecknad|oversubscribed|fulltecknad|tecknad till|tecknades till|registrerad|registered|tillförs|raising|bruttolikvid|gross proceeds|genomfört|har genomfört|completed/],
  ['dokument', /prospekt|prospectus|informationsdokument|information document|memorandum/],
  ['paminnelse', /sista dag|last day|påminnelse|reminder|inleds idag|commences|starts today|idag inleds/],
  ['villkor', /beslutar|beslutat|beslut om|genomför|avser|föreslår|offentliggör|announces|resolves|launches|terms|villkor|kallelse/],
];

const SWEDISH_HINT = /[åäö]|\b(och|av|för|avseende|offentliggör|inför|med|om)\b/;

export function classifyTitle(rawTitle) {
  const title = String(rawTitle ?? '').toLowerCase();
  const language = SWEDISH_HINT.test(title) ? 'sv' : 'en';
  if (!title || EXCLUDE.test(title)) {
    return { relevant: false, issueType: null, eventType: null, language };
  }
  let issue = ISSUE_PATTERNS.find(([, pattern]) => pattern.test(title));
  // Optionsserier skrivs med versaler ("TO7", "TO 2B"). Kontrolleras skiftlägeskänsligt så att engelska "to 20" inte räknas.
  if (issue?.[0] === 'emission' || !issue) {
    if (/\bTO\s?\d+[A-Z]?\b/.test(String(rawTitle))) issue = ['teckningsoptioner'];
  }
  if (!issue) return { relevant: false, issueType: null, eventType: null, language };
  const event = EVENT_PATTERNS.find(([, pattern]) => pattern.test(title));
  return {
    relevant: true,
    issueType: issue[0],
    eventType: event ? event[0] : 'ovrigt',
    language,
  };
}

export function issueTypeLabel(value) {
  if (!value) return 'Emission';
  if (ISSUE_TYPE_LABELS[value]) return ISSUE_TYPE_LABELS[value];
  // Äldre rader i databasen sparade typen som fri text, t.ex. "Foretradesemission".
  if (/f[oö]retr[aä]des/i.test(value)) return ISSUE_TYPE_LABELS.foretradesemission;
  return value;
}
