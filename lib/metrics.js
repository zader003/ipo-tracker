// Räknar fram mått ur de utlästa villkoren och kontrollerar att siffrorna hänger ihop.
// Allt räknas i kod så att samma indata alltid ger samma resultat.

import { todayInStockholm } from './time.js';

// Marknadsreferens som visas bredvid emissionskostnaden. Uppdatera när ny statistik publiceras.
export const MARKET_REFERENCE = {
  issueCostMedianPercent: {
    value: 7.2,
    label: 'Median för företrädesemissioner januari–augusti 2026',
    source: 'Affärsvärlden',
    url: 'https://www.affarsvarlden.se/artikel/foretradesemissioner-over-21-miljarder-in-i-ar-kraftig-okning',
  },
};

const round = (value, decimals = 1) => {
  if (value == null || !Number.isFinite(value)) return null;
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
};

const share = (part, whole) => (part != null && whole ? (part / whole) * 100 : null);

const formatNumber = (value) => new Intl.NumberFormat('sv-SE', { maximumFractionDigits: 2 }).format(value);

export function computeMetrics(terms) {
  const t = terms ?? {};
  const checks = [];
  const gross = t.gross_proceeds_max;

  const values = {
    dilution_percent: t.shares_before && t.new_shares_max
      ? round((t.new_shares_max / (t.shares_before + t.new_shares_max)) * 100)
      : null,
    issue_cost_percent: round(share(t.issue_costs, gross)),
    commitments_percent: round(share(t.commitments_amount, gross)),
    guarantee_percent: round(share(t.guarantee_amount, gross)),
    secured_percent: t.commitments_amount != null || t.guarantee_amount != null
      ? round(share((t.commitments_amount ?? 0) + (t.guarantee_amount ?? 0), gross))
      : null,
    implied_proceeds: t.subscription_price && t.new_shares_max ? round(t.subscription_price * t.new_shares_max, 0) : null,
    guarantee_fee_amount: t.guarantee_amount && t.guarantee_fee_percent != null
      ? round((t.guarantee_amount * t.guarantee_fee_percent) / 100, 0)
      : null,
  };

  if (values.implied_proceeds && gross) {
    const deviation = Math.abs(values.implied_proceeds - gross) / gross;
    if (deviation > 0.02) {
      checks.push({
        level: 'varning',
        message: `Teckningskurs × antal nya aktier blir ${formatNumber(values.implied_proceeds)}, men angivet belopp är ${formatNumber(gross)}. Vid unitemissioner kan kursen gälla per unit.`,
      });
    } else {
      checks.push({ level: 'ok', message: 'Teckningskurs × antal nya aktier stämmer med angivet belopp.' });
    }
  }
  if (values.secured_percent != null && values.secured_percent > 100.5) {
    checks.push({ level: 'varning', message: `Åtaganden och garantier summerar till ${values.secured_percent} procent av beloppet.` });
  }
  if (t.issue_costs != null && gross && t.issue_costs >= gross) {
    checks.push({ level: 'varning', message: 'Angivna emissionskostnader är lika stora som eller större än emissionsbeloppet.' });
  }

  const order = [
    ['record_date', 'subscription_start', 'Avstämningsdagen ligger efter teckningsperiodens start.'],
    ['subscription_start', 'subscription_end', 'Teckningsperioden slutar innan den börjar.'],
    ['rights_trading_start', 'rights_trading_end', 'Handeln med teckningsrätter slutar innan den börjar.'],
    ['rights_trading_end', 'subscription_end', 'Handeln med teckningsrätter slutar efter teckningsperioden.'],
    ['subscription_end', 'outcome_date', 'Utfallet offentliggörs före teckningsperiodens slut.'],
  ];
  for (const [first, second, message] of order) {
    if (t[first] && t[second] && t[first] > t[second]) checks.push({ level: 'varning', message });
  }

  return { values, checks };
}

export function statusFromDates(terms, today = todayInStockholm()) {
  const start = terms?.subscription_start;
  const end = terms?.subscription_end;
  if (start && today < start) return 'upcoming';
  if (end && today > end) return 'closed';
  if (start && end) return 'active';
  if (terms?.event_type === 'utfall') return 'closed';
  return 'unknown';
}
