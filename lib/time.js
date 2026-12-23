// Tidszonshjälp utan beroenden. MFN anger tider i svensk lokal tid.

function stockholmOffsetMinutes(utcDate) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Europe/Stockholm',
    hourCycle: 'h23',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).formatToParts(utcDate);
  const get = (type) => Number(parts.find((part) => part.type === type)?.value);
  const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'));
  return Math.round((asUtc - utcDate.getTime()) / 60000);
}

// "2026-12-02" + "15:36:00" i svensk tid -> ISO-tid i UTC.
export function stockholmToIso(date, time = '00:00:00') {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? '')) return null;
  const [hours = 0, minutes = 0, seconds = 0] = String(time).split(':').map(Number);
  const [year, month, day] = date.split('-').map(Number);
  const guess = new Date(Date.UTC(year, month - 1, day, hours, minutes, seconds));
  const offset = stockholmOffsetMinutes(guess);
  return new Date(guess.getTime() - offset * 60000).toISOString();
}

export function todayInStockholm(now = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Stockholm' }).format(now);
}
