import { useEffect, useMemo, useState } from 'react';
import { supabase } from './supabaseClient';
import { EVENT_TYPE_LABELS, issueTypeLabel } from '../lib/classify.js';
import { MARKET_REFERENCE, statusFromDates } from '../lib/metrics.js';

const TYPE_FILTERS = [
  ['alla', 'Alla'],
  ['foretradesemission', 'Företrädesemissioner'],
  ['riktad_emission', 'Riktade'],
  ['unitemission', 'Units'],
  ['ipo', 'Noteringar'],
  ['teckningsoptioner', 'Optioner'],
];

const STATUS_LABELS = {
  active: ['Teckning pågår', 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'],
  upcoming: ['Kommande', 'bg-amber-500/10 text-amber-400 border-amber-500/20'],
  closed: ['Avslutad', 'bg-slate-500/10 text-slate-400 border-slate-500/20'],
};

const numberFormat = new Intl.NumberFormat('sv-SE', { maximumFractionDigits: 2 });
const fmt = (value) => (value == null ? null : numberFormat.format(value));
const fmtMoney = (value, currency = 'SEK') => {
  if (value == null) return null;
  if (Math.abs(value) >= 1e6) return `${fmt(value / 1e6)} M${currency}`;
  return `${fmt(value)} ${currency}`;
};
const fmtPercent = (value) => (value == null ? null : `${fmt(value)} %`);
const fmtDate = (value) => (value ? new Date(value).toLocaleDateString('sv-SE') : null);
const joinParts = (...parts) => parts.filter(Boolean).join(' · ') || null;

function Skeleton({ className = '' }) {
  return <div className={`animate-pulse bg-slate-800 rounded-lg ${className}`} />;
}

function StatCard({ label, value, hint }) {
  return (
    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/60 flex flex-col gap-1">
      <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">{label}</p>
      <p className={`text-lg font-black mt-0.5 ${value ? 'text-white' : 'text-slate-600'}`}>{value ?? 'Uppgift saknas'}</p>
      {hint && <p className="text-[10px] text-slate-500">{hint}</p>}
    </div>
  );
}

function FactRow({ label, value, quote }) {
  if (!value) return null;
  return (
    <div className="py-2.5 border-b border-slate-800/70 last:border-b-0">
      <div className="flex justify-between gap-4 text-sm">
        <span className="text-slate-400">{label}</span>
        <span className="text-slate-100 font-semibold text-right">{value}</span>
      </div>
      {quote && <p className="text-[11px] text-slate-500 mt-1 italic">Källa: ”{quote}”</p>}
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section className="bg-slate-950 p-5 rounded-xl border border-slate-800">
      <h3 className="font-bold text-sm uppercase tracking-wider text-slate-400 mb-2">{title}</h3>
      {children}
    </section>
  );
}

function sortKey(emission) {
  return emission.published_at ?? emission.created_at ?? '';
}

export default function IPODashboard() {
  const [emissions, setEmissions] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [filter, setFilter] = useState('alla');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadData() {
      try {
        const { data, error: dbError } = await supabase
          .from('emissions')
          .select('*, companies (*)')
          .order('created_at', { ascending: false })
          .limit(300);
        if (dbError) throw dbError;
        const sorted = [...(data ?? [])].sort((a, b) => String(sortKey(b)).localeCompare(String(sortKey(a))));
        setEmissions(sorted);
        if (sorted.length > 0) setSelectedId(sorted[0].id);
      } catch (err) {
        setError(err.message ?? 'Okänt databasfel');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const visible = useMemo(
    () => emissions.filter((e) => filter === 'alla' || e.issue_type === filter),
    [emissions, filter],
  );
  const selected = emissions.find((e) => e.id === selectedId) ?? visible[0] ?? null;

  if (loading) return (
    <div className="min-h-screen bg-slate-900 flex flex-col md:flex-row">
      <aside className="w-full md:w-80 bg-slate-950 border-r border-slate-800 p-4 space-y-2">
        <Skeleton className="h-8 w-40 mb-6" />
        {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-14 w-full rounded-xl" />)}
      </aside>
      <div className="flex-1 p-6 space-y-4">
        <Skeleton className="h-20 w-full rounded-xl" />
        <div className="grid grid-cols-4 gap-4">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
        <Skeleton className="h-40 w-full rounded-xl" />
      </div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-10">
      <div className="bg-rose-950/40 border border-rose-800 rounded-2xl p-8 max-w-md text-center">
        <h2 className="text-lg font-bold text-rose-300 mb-2">Databasanslutningen misslyckades</h2>
        <p className="text-sm text-slate-400">{error}</p>
      </div>
    </div>
  );

  if (emissions.length === 0) return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-10">
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-10 max-w-md text-center">
        <h2 className="text-xl font-black text-white mb-2">Inga emissioner ännu</h2>
        <p className="text-sm text-slate-400 mb-4">Insamlingen körs varje morgon. Ett enskilt pressmeddelande kan läsas in manuellt:</p>
        <code className="block bg-slate-800 text-indigo-300 text-xs p-3 rounded-xl">node scripts/analyze.mjs &lt;länk&gt; --spara</code>
      </div>
    </div>
  );

  const comp = selected?.companies;
  const t = selected?.terms ?? {};
  const q = t.evidence ?? {};
  const m = selected?.metrics ?? {};
  const currency = selected?.currency || t.currency || 'SEK';
  // Status räknas när sidan visas, eftersom den sparade statusen blir inaktuell när datumen passeras.
  const status = STATUS_LABELS[statusFromDates({
    subscription_start: t.subscription_start ?? selected?.subscription_start,
    subscription_end: t.subscription_end ?? selected?.subscription_end,
    event_type: selected?.event_type,
  })];
  const checks = selected?.checks ?? [];
  const hasFacts = Boolean(selected?.terms);
  const costReference = MARKET_REFERENCE.issueCostMedianPercent;

  const timeline = [
    ['Avstämningsdag', t.record_date],
    ['Handel med teckningsrätter', joinParts(t.rights_trading_start, t.rights_trading_end) && `${t.rights_trading_start ?? '?'} – ${t.rights_trading_end ?? '?'}`],
    ['Teckningsperiod', (t.subscription_start || t.subscription_end || selected?.subscription_start) && `${t.subscription_start ?? selected?.subscription_start ?? '?'} – ${t.subscription_end ?? selected?.subscription_end ?? '?'}`],
    ['Utfall offentliggörs', t.outcome_date],
    ['Första handelsdag', t.first_trading_day ?? selected?.trading_start],
    ['Lock-up till', t.lock_up_end],
  ].filter(([, value]) => value);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans antialiased flex flex-col md:flex-row">
      <aside className="w-full md:w-80 bg-slate-950 border-b md:border-b-0 md:border-r border-slate-800 p-4 shrink-0 md:h-screen md:sticky md:top-0 flex flex-col">
        <div className="mb-4">
          <h2 className="text-xl font-black text-indigo-400 tracking-wider">IPO-AKUTEN</h2>
          <p className="text-[10px] text-slate-500 uppercase font-bold">Faktakort om svenska emissioner</p>
        </div>
        <div className="flex flex-wrap gap-1.5 mb-3">
          {TYPE_FILTERS.map(([value, label]) => (
            <button key={value} onClick={() => setFilter(value)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${filter === value ? 'bg-indigo-600 border-indigo-500 text-white' : 'border-slate-800 text-slate-400 hover:bg-slate-900'}`}>
              {label}
            </button>
          ))}
        </div>
        <div className="space-y-1 overflow-y-auto pr-1">
          {visible.map((e) => (
            <button key={e.id} onClick={() => setSelectedId(e.id)}
              className={`w-full text-left p-3 rounded-xl text-sm transition flex flex-col gap-0.5 ${selected?.id === e.id ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-900'}`}>
              <span className="font-semibold">{e.companies?.name ?? '—'}</span>
              <span className={`text-[11px] ${selected?.id === e.id ? 'text-indigo-200' : 'text-slate-500'}`}>
                {joinParts(issueTypeLabel(e.issue_type ?? e.type), EVENT_TYPE_LABELS[e.event_type], fmtDate(e.published_at ?? e.created_at))}
              </span>
            </button>
          ))}
          {visible.length === 0 && <p className="text-xs text-slate-500 p-3">Inga poster av den här typen.</p>}
        </div>
      </aside>

      <div className="flex-1 flex flex-col">
        <header className="bg-slate-950/50 backdrop-blur-md border-b border-slate-800 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-wider">{issueTypeLabel(selected?.issue_type ?? selected?.type)}</span>
              {EVENT_TYPE_LABELS[selected?.event_type] && (
                <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-slate-500/10 text-slate-300 border border-slate-500/20 uppercase tracking-wider">{EVENT_TYPE_LABELS[selected.event_type]}</span>
              )}
              {status && <span className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider border ${status[1]}`}>{status[0]}</span>}
            </div>
            <h1 className="text-3xl font-extrabold text-white mt-1">{comp?.name ?? t.company_name ?? '—'}</h1>
            {selected?.title && <p className="text-sm text-slate-400 mt-1 max-w-3xl">{selected.title}</p>}
            <p className="text-[11px] text-slate-500 mt-1">
              {joinParts(selected?.published_at && `Publicerat ${fmtDate(selected.published_at)}`, t.marketplace, selected?.source && `via ${selected.source === 'cision' ? 'Cision' : 'MFN'}`)}
            </p>
          </div>
          {selected?.source_url && (
            <a href={selected.source_url} target="_blank" rel="noreferrer" className="px-4 py-2 text-xs font-medium bg-slate-800 text-slate-200 rounded-lg hover:bg-slate-700 transition border border-slate-700 self-start lg:self-auto">
              Läs pressmeddelandet
            </a>
          )}
        </header>

        <main className="p-6 max-w-6xl w-full mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <StatCard label="Belopp (högst)" value={fmtMoney(t.gross_proceeds_max, currency) ?? (selected?.amount_msek != null ? `${fmt(selected.amount_msek)} MSEK` : null)} />
              <StatCard label="Teckningskurs" value={t.subscription_price != null || selected?.subscription_price != null ? `${fmt(t.subscription_price ?? selected.subscription_price)} ${currency}` : null} />
              <StatCard label="Utspädning (högst)" value={fmtPercent(m.dilution_percent)} />
              <StatCard label="Säkerställt" value={fmtPercent(m.secured_percent)} hint={m.secured_percent != null ? 'Åtaganden och garantier' : null} />
            </div>

            {!hasFacts && (
              <p className="text-xs text-slate-500 bg-slate-950 border border-slate-800 rounded-xl p-4">
                Den här posten lades in före faktakorten och saknar utlästa villkor. Se pressmeddelandet.
              </p>
            )}

            {hasFacts && (
              <Section title="Villkor">
                <FactRow label="Teckningskurs" value={t.subscription_price != null ? `${fmt(t.subscription_price)} ${currency}` : null} quote={q.subscription_price} />
                <FactRow label="Villkor" value={t.ratio_text} />
                <FactRow label="Aktier före emissionen" value={fmt(t.shares_before)} quote={q.shares_before} />
                <FactRow label="Nya aktier (högst)" value={fmt(t.new_shares_max)} quote={q.new_shares_max} />
                <FactRow label="Belopp före kostnader (högst)" value={fmtMoney(t.gross_proceeds_max, currency)} quote={q.gross_proceeds_max} />
                <FactRow label="Tecknat belopp" value={fmtMoney(t.gross_proceeds_outcome, currency)} quote={q.gross_proceeds_outcome} />
                <FactRow label="Teckningsgrad" value={fmtPercent(t.subscription_rate_percent)} quote={q.subscription_rate_percent} />
                <FactRow label="Teckningsförbindelser" value={joinParts(fmtMoney(t.commitments_amount, currency), fmtPercent(m.commitments_percent))} quote={q.commitments_amount} />
                <FactRow label="Garantiåtaganden" value={joinParts(fmtMoney(t.guarantee_amount, currency), fmtPercent(m.guarantee_percent))} quote={q.guarantee_amount} />
                <FactRow
                  label="Garantiersättning"
                  value={joinParts(fmtPercent(t.guarantee_fee_percent), { kontant: 'kontant', aktier: 'i aktier', kontant_eller_aktier: 'kontant eller i aktier' }[t.guarantee_fee_form], m.guarantee_fee_amount != null && `cirka ${fmtMoney(m.guarantee_fee_amount, currency)}`)}
                  quote={q.guarantee_fee_percent}
                />
                <FactRow label="Emissionskostnader" value={joinParts(fmtMoney(t.issue_costs, currency), fmtPercent(m.issue_cost_percent) && `${fmtPercent(m.issue_cost_percent)} av beloppet`)} quote={q.issue_costs} />
                {m.issue_cost_percent != null && (
                  <p className="text-[11px] text-slate-500 pt-2">
                    Som jämförelse: {costReference.label.toLowerCase()} var {fmt(costReference.value)} % enligt{' '}
                    <a href={costReference.url} target="_blank" rel="noreferrer" className="underline hover:text-slate-300">{costReference.source}</a>.
                  </p>
                )}
                <FactRow label="Lock-up" value={t.lock_up_text} />
                <FactRow label="Användning av likviden" value={t.use_of_proceeds} />
                <FactRow label="Rådgivare" value={t.advisers?.length ? t.advisers.map((a) => (a.role ? `${a.name} (${a.role})` : a.name)).join(', ') : null} />
              </Section>
            )}

            {timeline.length > 0 && (
              <Section title="Tidslinje">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
                  {timeline.map(([label, value]) => <FactRow key={label} label={label} value={value} />)}
                </div>
              </Section>
            )}
          </div>

          <div className="lg:col-span-1 space-y-6">
            {selected?.summary && (
              <Section title="Sammanfattning">
                <p className="text-sm text-slate-300 leading-relaxed">{selected.summary}</p>
                <p className="text-[10px] text-slate-500 mt-3">
                  AI-genererad ur pressmeddelandet{selected.ai_model ? ` (${selected.ai_model}, ${fmtDate(selected.ai_generated_at)})` : ''}. Kontrollera mot källan.
                </p>
              </Section>
            )}

            {checks.length > 0 && (
              <Section title="Kontroll av siffrorna">
                <ul className="space-y-2">
                  {checks.map((check, idx) => (
                    <li key={idx} className={`text-xs leading-relaxed ${check.level === 'varning' ? 'text-amber-300' : check.level === 'ok' ? 'text-emerald-300' : 'text-slate-400'}`}>
                      {check.message}
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            <section className="p-5 rounded-xl border border-slate-800 text-[11px] text-slate-500 leading-relaxed space-y-2">
              <p>Uppgifterna läses ut automatiskt ur bolagens pressmeddelanden och kan innehålla fel. Kontrollera alltid mot pressmeddelandet och prospektet eller informationsdokumentet.</p>
              <p>Sidan innehåller fakta, inte rekommendationer om att teckna eller avstå.</p>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
