/* Halo Forecasts, public record page. One file, no build step, no third-party code, fonts, trackers or cookies.
   It only READS the public files that sit beside it (index.json, scorecard.json, batches/, judgements/, reviews/,
   errata/, forecasts.xlsx, METHOD.md, brand.json). It never writes anything and never hard-codes a forecast.
   The page logic mirrors forecasts.js in Halo (scoring rules = tools/forecast/score.py, rulebook sections 9, 11, 13, 16). */
(function () {
'use strict';
const SITE = 'https://lxches.github.io/halo-forecasts/';   // where GitHub Pages serves this repository (for the Internet Archive link)
const REPO = 'https://github.com/LXChes/halo-forecasts';
const FC_FIRST = 'The first batch is made on Monday 4 January 2027.';
const FC_DISCLAIMER = 'Halo’s forecasts are probabilities made by an automated system, published to test and record its accuracy in public. They are not investment, financial, legal or political advice, and not a recommendation to do anything.';
const FC_SIM_LINE = 'Halo’s simulator explores “what if” scenarios and is not a forecast. The Forecasts section is different: these are real, dated predictions, locked when made and scored when they come due.';
const FC_BY = {
  name: 'Luke Chesney',
  short: 'Luke',
  bio: 'I’m Luke Chesney. I’m drawn to the point where politics meets money: how an election, a sanctions package or a surprise rate decision ends up in a currency, a bond yield or a country’s risk. I designed and built this political and financial risk analysis tool to bring the story and the numbers together, and this forecasting record is how I hold it to account: dated calls, locked when made and scored in public, misses included. I’m working towards a career in geopolitical and financial risk analysis and research, so if that’s your world, I’d love to talk.',
  linkedin: 'https://www.linkedin.com/in/lukexchesney/',
  substack: 'https://substack.com/@lxches',
  email: 'lukechesney06@gmail.com',
  cv: ''
};
const FC_CREDIT = 'Forecasts by Halo, an automated forecasting system designed and built by ' + FC_BY.name + '.';
const FC_COUNTRIES = { BRA: 'Brazil', MEX: 'Mexico', ARG: 'Argentina', TUR: 'Türkiye', POL: 'Poland', EGY: 'Egypt', NGA: 'Nigeria', ZAF: 'South Africa', IND: 'India', IDN: 'Indonesia', VNM: 'Vietnam', PAK: 'Pakistan' };
const FC_TYPES = { elections: 'Elections and votes', 'central-banks': 'Central banks and money', 'sanctions-trade': 'Sanctions and trade measures', 'sovereign-finance': 'Sovereign finance', 'unrest-conflict': 'Unrest and conflict', 'leaders-coups': 'Leaders and coups', 'laws-policy': 'Laws and policy', markets: 'Markets' };
const FC_AREAS = { 'us-china': 'US and China', 'europe-russia-ukraine': 'Europe and Russia–Ukraine', 'middle-east-gulf': 'Middle East and Gulf', 'energy-opec': 'Energy and OPEC', 'global-institutions': 'Global institutions and multilateral events' };
const FC_BANDS = ['up to 2 months', '2 to 4 months', '4 to 6 months'];
const FC_LADDER = { 1: 'the primary source named in the question', 2: 'the backup source', 3: 'two independent major outlets', 4: 'no source settled it' };
const FC_LADDER_LABEL = 'A judgement set out step by step, not a statistical model.';
const FC_MARKS = { agree: 'Agree', higher: 'I’d go higher', lower: 'I’d go lower' };
const FC_TABS = [['open', 'Open'], ['resolved', 'Resolved'], ['scorecard', 'Scorecard'], ['method', 'Method']];
const ICON = {
  book: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/></svg>',
  linkedin: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 11v5M8 8v.01M12 16v-5M12 13a2.5 2.5 0 0 1 5 0v3"/></svg>',
  mail: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M3 7l9 6 9-6"/></svg>'
};
const FC = { status: 'loading', tab: 'open', who: 'all', type: 'all', batches: [], items: {}, judg: {}, reviews: {}, errata: {}, card: null,
  skipped: 0, xlsx: false, method: null, verify: {}, brand: { siteName: 'Halo', logoText: 'Halo', logoFile: '' } };

/* ---------- small helpers ---------- */
const esc = s => String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fcWho = f => f.scope === 'global' ? 'Global: ' + (FC_AREAS[f.area] || 'other') : (FC_COUNTRIES[f.country] || f.country || '');
const fcUrl = u => typeof u === 'string' && /^https:\/\/[^\s"'<>]+$/.test(u) ? u : '';
const fcLink = (u, t) => fcUrl(u) ? '<a href="' + esc(fcUrl(u)) + '" target="_blank" rel="noreferrer noopener">' + esc(t || u) + ' &#8599;</a>' : esc(t || u || '');
const fcDate = d => { try { return /^\d{4}-\d{2}-\d{2}$/.test(d) ? new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : esc(d || ''); } catch (e) { return esc(String(d)); } };
const fcTime = t => { try { const d = new Date(t); return isNaN(d) ? '' : d.toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) + ' UTC'; } catch (e) { return ''; } };
const fcMonth = b => { try { return new Date(b + '-01T00:00:00Z').toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }); } catch (e) { return b; } };
const fcPct = x => x === null || x === undefined ? 'Not available' : (Math.round(x * 1000) / 10).toFixed(1).replace(/\.0$/, '') + '%';
const fcNum = x => x === null || x === undefined ? 'Not available' : x.toFixed(2);
const fcIdKey = id => { const m = /^(.*)-(\d+)$/.exec(String(id)); return m ? [m[1], +m[2]] : [String(id), 0]; };
const fcById = (a, b) => { const x = fcIdKey(a.id), y = fcIdKey(b.id); return x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : x[1] - y[1]; };
function fcAddMonths(d, n) {
  const y = d.getUTCFullYear(), m = d.getUTCMonth() + n, last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m, Math.min(d.getUTCDate(), last)));
}
function fcBand(f) {
  const lock = new Date(String(f.lockedAt || '').slice(0, 10) + 'T00:00:00Z'), rb = new Date(f.resolveBy + 'T00:00:00Z');
  if (isNaN(lock) || isNaN(rb)) return 'unknown';
  return rb <= fcAddMonths(lock, 2) ? FC_BANDS[0] : rb <= fcAddMonths(lock, 4) ? FC_BANDS[1] : FC_BANDS[2];
}
function fcOk(f) {
  return f && typeof f === 'object' && typeof f.id === 'string' && typeof f.question === 'string' && Number.isInteger(f.probability)
    && f.probability >= 1 && f.probability <= 99 && typeof f.baseRate === 'number' && /^\d{4}-\d{2}-\d{2}$/.test(String(f.resolveBy));
}

/* ---------- scoring (rulebook section 9; the same rules as tools/forecast/score.py) ---------- */
const fcR4 = x => x === null || x === undefined ? null : Math.round(x * 1e4) / 1e4;
function fcEffective(list) {
  if (!list || !list.length) return null;
  let cur = list.find(j => !j.correctionOf) || null; const seen = new Set();
  while (cur && !seen.has(cur.judgementId)) { seen.add(cur.judgementId); const nx = list.find(j => j.correctionOf === cur.judgementId); if (!nx) return cur; cur = nx; }
  return cur;
}
function fcHit(p, o) { return p === 50 ? 0.5 : ((p > 50) === (o === 'yes') ? 1 : 0); }
function fcBrier(p, o) { return Math.pow(p / 100 - (o === 'yes' ? 1 : 0), 2); }
function fcSummary(rows) {
  const n = rows.length;
  if (!n) return { n: 0, hitRate: null, brier: null, baseRateBrier: null, skill: null };
  const hr = rows.reduce((a, r) => a + fcHit(r.f.probability, r.o), 0) / n;
  const b = rows.reduce((a, r) => a + fcBrier(r.f.probability, r.o), 0) / n;
  const bb = rows.reduce((a, r) => a + fcBrier(r.f.baseRate, r.o), 0) / n;
  return { n, hitRate: fcR4(hr), brier: fcR4(b), baseRateBrier: fcR4(bb), skill: bb === 0 ? null : fcR4(1 - b / bb) };
}
function fcCalibration(rows) {
  const bands = [];
  for (let i = 0; i < 10; i++) {
    const inb = rows.filter(r => Math.min(Math.floor(r.f.probability / 10), 9) === i), yes = inb.filter(r => r.o === 'yes').length;
    bands.push({ band: (i * 10) + '–' + (i * 10 + 10) + '%', from: i * 10, to: i * 10 + 10, n: inb.length, yes, rate: inb.length ? fcR4(yes / inb.length) : null,
      meanForecast: inb.length ? fcR4(inb.reduce((a, r) => a + r.f.probability, 0) / inb.length / 100) : null, tooFew: inb.length < 5 });
  }
  return { shown: rows.length >= 50, n: rows.length, needed: 50, bands };
}
function fcAll() {
  const all = [];
  FC.batches.forEach(b => (FC.items[b.batch] || []).forEach(f => all.push({ f, b, j: fcEffective((FC.judg[b.batch] || []).filter(j => j.forecastId === f.id)) })));
  return all.sort((a, b) => fcById(a.f, b.f));
}
function fcMatch(x) {
  if (FC.who === 'GLB' && x.f.scope !== 'global') return false;
  if (FC.who !== 'all' && FC.who !== 'GLB' && x.f.country !== FC.who) return false;
  return FC.type === 'all' || x.f.type === FC.type;
}
const fcScoreOf = list => list.filter(x => x.j && (x.j.outcome === 'yes' || x.j.outcome === 'no')).map(x => ({ f: x.f, o: x.j.outcome }));

/* ---------- loading: public files from this same site only ---------- */
async function getJson(path, optional) {
  try {
    const r = await fetch(path, { cache: 'no-store' });
    if (!r.ok) { if (optional) return null; throw new Error(path + ' ' + r.status); }
    return await r.json();
  } catch (e) { if (optional) return null; throw e; }
}
async function load() {
  FC.status = 'loading'; render();
  getJson('brand.json', true).then(b => { if (b && typeof b.siteName === 'string' && b.siteName.trim()) { FC.brand = { siteName: b.siteName, logoText: b.logoText || b.siteName, logoFile: typeof b.logoFile === 'string' ? b.logoFile : '' }; render(); } });
  fetch('METHOD.md', { cache: 'no-store' }).then(r => r.ok ? r.text() : null).then(t => { FC.method = t; render(); }).catch(() => { /* the Method tab says so */ });
  fetch('forecasts.xlsx', { method: 'HEAD', cache: 'no-store' }).then(r => { FC.xlsx = r.ok; render(); }).catch(() => { FC.xlsx = false; });
  let index = null;
  try {
    const r = await fetch('index.json', { cache: 'no-store' });
    if (r.status === 404) index = false;
    else if (!r.ok) throw new Error('index ' + r.status);
    else index = await r.json();
  } catch (e) { FC.status = 'error'; render(); return; }
  try {
    if (index === false || !index || !Array.isArray(index.batches)) { FC.batches = []; FC.status = 'ready'; render(); return; }
    const list = index.batches.filter(b => b && /^\d{4}-(0[1-9]|1[0-2])$/.test(String(b.batch)) && !b.test).sort((a, b) => a.batch < b.batch ? 1 : -1);
    const items = {}, judg = {}, reviews = {}, errata = {}; let skipped = 0;
    for (const b of list) {
      const file = await getJson('batches/' + b.batch + '.json');
      const fs = Array.isArray(file && file.forecasts) ? file.forecasts : [];
      items[b.batch] = fs.filter(fcOk).sort(fcById);
      skipped += fs.length - items[b.batch].length;
      const js = await getJson('judgements/' + b.batch + '.json', true);
      judg[b.batch] = (Array.isArray(js) ? js : []).filter(j => j && typeof j.forecastId === 'string' && ['yes', 'no', 'unresolved', 'void'].includes(j.outcome));
      const rv = await getJson('reviews/' + b.batch + '.json', true);
      if (rv && typeof rv === 'object') reviews[b.batch] = rv;
      const er = await getJson('errata/' + b.batch + '.json', true);
      errata[b.batch] = Array.isArray(er) ? er.filter(e => e && typeof e.forecastId === 'string') : [];
    }
    const card = await getJson('scorecard.json', true);
    Object.assign(FC, { batches: list, items, judg, reviews, errata, card, skipped, status: 'ready' });
    render();
    verifyAll();
  } catch (e) { FC.status = 'error'; render(); }
}

/* the in-browser fingerprint check: hash the stored batch file's own bytes and compare with the published .sha256 */
async function sha256Hex(buf) {
  const d = await crypto.subtle.digest('SHA-256', buf);
  return Array.from(new Uint8Array(d)).map(x => x.toString(16).padStart(2, '0')).join('');
}
async function verifyAll() {
  if (!(window.crypto && crypto.subtle)) return;
  for (const b of FC.batches) {
    try {
      const [fr, sr] = await Promise.all([fetch('batches/' + b.batch + '.json', { cache: 'no-store' }), fetch('batches/' + b.batch + '.sha256', { cache: 'no-store' })]);
      if (!fr.ok || !sr.ok) { FC.verify[b.batch] = { state: 'missing' }; continue; }
      const computed = await sha256Hex(await fr.arrayBuffer());
      const published = ((await sr.text()).trim().split(/\s+/)[0] || '').toLowerCase();
      FC.verify[b.batch] = { state: computed === published ? 'ok' : 'differs', computed, published };
    } catch (e) { FC.verify[b.batch] = { state: 'missing' }; }
  }
  render();
}

/* ---------- views ---------- */
function logoHtml() {
  const t = String(FC.brand.logoText || FC.brand.siteName || 'Halo');
  if (FC.brand.logoFile && /^[A-Za-z0-9._-]+$/.test(FC.brand.logoFile)) return '<img class="logo-img" src="' + esc(FC.brand.logoFile) + '" alt="' + esc(FC.brand.siteName) + '">';
  return '<span class="logo" aria-hidden="true"><span class="h"><svg class="halo" viewBox="0 0 28 10" fill="none" aria-hidden="true"><ellipse cx="14" cy="5" rx="11.5" ry="3.2" stroke="currentColor" stroke-width="1.35"/></svg>' + esc(t.charAt(0)) + '</span>' + esc(t.slice(1)) + '<span class="dot"></span></span>';
}
function pageHtml() {
  const tab = FC_TABS.some(t => t[0] === FC.tab) ? FC.tab : 'open';
  let h = '<div class="page-head"><span class="eyebrow">Public track record</span><h1>Forecasts</h1>'
    + '<p class="lede">Dated, checkable forecasts about 12 countries and a few global questions. Each is locked when made, judged automatically when it comes due, and scored in public, misses included.</p>'
    + '<p class="fc-credit">' + esc(FC_CREDIT) + '</p>'
    + (FC.xlsx ? '<p class="fc-actions"><a class="btn" href="forecasts.xlsx" download>Download the spreadsheet</a></p>' : '') + '</div>';
  h += '<div class="fc-tabs seg" role="group" aria-label="Forecasts tabs">' + FC_TABS.map(t => '<button type="button" data-tab="' + t[0] + '" aria-pressed="' + (tab === t[0]) + '">' + t[1] + '</button>').join('') + '</div>';
  if (tab === 'method') h += methodHtml();
  else if (FC.status === 'loading') h += '<p class="fc-empty" role="status">Opening the forecasts…</p>';
  else if (FC.status !== 'ready') h += '<div class="errbox" role="alert"><span class="eyebrow">Not available right now</span><p>The forecast files could not be opened just now. The Method tab still works.</p><p><button type="button" class="btn" data-reload="1">Try again</button></p></div>';
  else if (!FC.batches.length) h += '<div class="fc-empty" role="status"><b>No forecasts yet.</b><p>' + esc(FC_FIRST) + ' Each month Halo makes 30: two for each of the 12 countries and six Global ones, each looking one to six months ahead.</p><p>' + esc(FC_DISCLAIMER) + '</p></div>';
  else if (tab === 'open') h += listHtml(false);
  else if (tab === 'resolved') h += listHtml(true);
  else h += scorecardHtml();
  if (FC.status === 'ready' && FC.skipped) h += '<p class="fc-note">' + FC.skipped + ' record' + (FC.skipped > 1 ? 's' : '') + ' could not be shown because ' + (FC.skipped > 1 ? 'they are' : 'it is') + ' incomplete.</p>';
  return h + byHtml();
}
function filterHtml() {
  return '<div class="fc-filters" role="group" aria-label="Filter forecasts"><label>Country or Global <select data-in="who">'
    + [['all', 'All'], ['GLB', 'Global']].concat(Object.keys(FC_COUNTRIES).map(k => [k, FC_COUNTRIES[k]])).map(o => '<option value="' + esc(o[0]) + '"' + (FC.who === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('')
    + '</select></label><label>Type <select data-in="type">'
    + [['all', 'All types']].concat(Object.keys(FC_TYPES).map(k => [k, FC_TYPES[k]])).map(o => '<option value="' + esc(o[0]) + '"' + (FC.type === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('')
    + '</select></label></div>';
}
function matchLine(b) {
  const m = b.fingerprintMatches;
  if (m === true) return 'The stored batch matches its batch-day fingerprint.';
  if (m === false) return 'WARNING: the stored batch does NOT match its batch-day fingerprint. Something has changed since it was locked.';
  return '';
}
function batchHead(b) {
  const rv = FC.reviews[b.batch], reviewed = (rv && rv.reviewedOn) || b.reviewedOn;
  const short = Array.isArray(b.shortfalls) ? b.shortfalls.filter(s => s && s.who) : [];
  return '<div class="fc-bhead"><h2>' + esc(fcMonth(b.batch)) + ' batch</h2><p class="fc-bmeta">'
    + (b.lockedAt ? 'Locked ' + esc(fcTime(b.lockedAt)) + ' &middot; ' : '') + (Number.isInteger(b.count) ? b.count + ' forecasts &middot; ' : '') + 'method version ' + esc(b.methodVersion || 1)
    + ' &middot; <span class="fc-badge' + (reviewed ? ' ok' : '') + '">' + (reviewed ? 'Reviewed by Luke, ' + fcDate(reviewed) : 'Awaiting review') + '</span></p>'
    + (b.fingerprint ? '<p class="fc-fp">Fingerprint (SHA-256) <code class="fc-code">' + esc(String(b.fingerprint)) + '</code> <a href="#method/fc-check">How to check it</a></p>' : '')
    + (matchLine(b) ? '<p class="fc-match' + (b.fingerprintMatches === false ? ' bad' : '') + '" role="' + (b.fingerprintMatches === false ? 'alert' : 'status') + '">' + esc(matchLine(b)) + '</p>' : '')
    + (short.length ? '<p class="fc-short"><b>Shortfalls:</b> ' + short.map(s => esc(s.who === 'GLB' ? 'Global' : (FC_COUNTRIES[s.who] || s.who)) + ': ' + esc(s.made) + ' of ' + esc(s.target) + (s.reason ? '; ' + esc(s.reason) : '')).join('. ') + '.</p>' : '')
    + '</div>';
}

/* the evidence pack (rulebook section 16), read from the locked forecast, never worked out here */
const fcSigned = n => (n > 0 ? '+' : n < 0 ? '−' : '±') + Math.abs(n);
const fcSpoken = n => n > 0 ? 'plus ' + n + ' points' : n < 0 ? 'minus ' + Math.abs(n) + ' points' : 'no change';
const fcRound = x => Math.floor(x + 0.5);
function fcEvidenceOk(e) { return e && typeof e === 'object' && e.ladder && Array.isArray(e.ladder.factors) && e.ladder.factors.length && typeof e.ladder.baseRate === 'number' && Array.isArray(e.items); }
function evidenceHtml(f) {
  const e = f.evidence;
  if (!fcEvidenceOk(e)) return '<p class="fc-jmeta">No evidence pack: made under method version ' + esc(f.methodVersion || 1) + ', before evidence packs began.</p>';
  const lad = e.ladder, items = {}; e.items.forEach(i => { if (i && typeof i === 'object') items[i.id] = i; });
  const sum = lad.factors.reduce((a, x) => a + (Number.isInteger(x && x.points) ? x.points : 0), 0);
  const steps = lad.factors.map(x => '<span class="fc-step">' + fcSigned(x && x.points) + (x && x.kind === 'country-risk' ? ' Country risk' : '') + '</span>');
  const line = 'Base rate ' + esc(Math.round(lad.baseRate * 10) / 10) + '% → ' + steps.join(' → ') + ' = ' + esc(lad.probability) + '%';
  let h = '<div class="fc-evi-body"><p class="fc-ladder" role="img" aria-label="The ladder: base rate ' + esc(lad.baseRate) + ' per cent, then ' + lad.factors.map(x => fcSpoken(x && x.points)).join(', then ') + ', equals ' + esc(lad.probability) + ' per cent">' + line + '</p>'
    + '<p class="fc-jmeta">' + esc(FC_LADDER_LABEL) + ' (' + fcRound(lad.baseRate) + ' ' + (sum < 0 ? '− ' : '+ ') + Math.abs(sum) + ' = ' + (fcRound(lad.baseRate) + sum) + ')</p><ol class="fc-factors">';
  lad.factors.forEach(x => {
    if (!x || typeof x !== 'object') return;
    h += '<li><p><b class="num">' + fcSigned(x.points) + '</b> ' + (x.kind === 'country-risk' ? '<span class="chip">Country risk</span> ' : '') + esc(x.text || '') + '</p>';
    if (x.kind === 'country-risk') {
      h += '<p class="fc-jmeta">Read from the Country risk build of ' + fcDate(x.built) + (x.country ? ' for ' + esc(FC_COUNTRIES[x.country] || x.country) : '') + '. Its points may be 0: yearly scores are a weak guide to a question due within six months.</p>';
      if (Array.isArray(x.pillars)) h += '<ul class="plainlist fc-pillars">' + x.pillars.map(p => p && typeof p === 'object' ? '<li><b>' + esc(String(p.id || '').toUpperCase()) + ' ' + esc(p.name || '') + ':</b> '
        + (typeof p.score === 'number' ? '<span class="num">' + esc(p.score) + ' / 100</span> (0 is lowest risk, 100 highest)' : '<span>Not available</span>')
        + (Array.isArray(p.inputs) && p.inputs.length ? '<ul class="plainlist">' + p.inputs.map(i => i && typeof i === 'object' ? '<li>' + esc(i.name) + ': <span class="num">' + esc(i.value) + '</span>, ' + esc(i.year) + ' (' + esc(i.src) + ')</li>' : '').join('') + '</ul>' : '') + '</li>' : '').join('') + '</ul>';
    }
    const its = Array.isArray(x.items) ? x.items.map(id => items[id]).filter(Boolean) : [];
    if (its.length) h += '<p class="fc-jmeta">Rests on: ' + its.map(i => esc(i.name)).join('; ') + '.</p>';
    h += '</li>';
  });
  h += '</ol><p><b>Evidence items</b></p><ul class="plainlist fc-items">' + e.items.map(i => i && typeof i === 'object'
    ? '<li><b>' + esc(i.name) + ':</b> <span class="num">' + esc(i.value) + (i.unit ? ' ' + esc(i.unit) : '') + '</span>. Covers ' + esc(i.periodCovers) + '; read on ' + fcDate(i.readOn) + '; source ' + fcLink(i.url, i.src) + (i.calculatedByHalo ? '; <i>calculated by Halo</i>' : '') + '.</li>' : '').join('') + '</ul>'
    + '<p><b>Assumptions.</b> ' + esc(e.assumptions || '') + '</p><p><b>What would change it.</b> ' + esc(e.wouldChange || '') + '</p>'
    + '<p class="fc-jmeta">As at the lock time. The evidence pack is locked and fingerprinted with the forecast and is never added to or improved afterwards.</p></div>';
  return h;
}
function cardHtml(x) {
  const f = x.f, j = x.j, mark = ((FC.reviews[f.batch] || {}).marks || {})[f.id];
  const src = (s, label) => s && typeof s === 'object' ? '<li>' + label + ': ' + fcLink(s.url, s.name || s.url) + '</li>' : '';
  let h = '<article class="fc-card" id="fc-' + esc(f.id) + '"><div class="fc-top"><span class="chip">' + esc(fcWho(f)) + '</span><span class="fc-type">' + esc(FC_TYPES[f.type] || f.type || '') + '</span><span class="fc-id num">' + esc(f.id) + '</span></div>'
    + '<h3 class="fc-q">' + esc(f.question) + '</h3>'
    + '<div class="fc-nums"><div class="fc-p"><b class="num">' + f.probability + '%</b><span>Halo</span></div><div><b class="num">' + esc(Math.round(f.baseRate * 10) / 10) + '%</b><span>Base rate</span></div><div><b>' + fcDate(f.resolveBy) + '</b><span>Resolve by, 23:59 UTC</span></div></div>';
  if (j) {
    const cls = j.outcome === 'yes' || j.outcome === 'no' ? (fcHit(f.probability, j.outcome) === 1 ? 'hit' : fcHit(f.probability, j.outcome) === 0 ? 'miss' : 'half') : 'nos';
    h += '<div class="fc-out ' + cls + '"><b>' + ({ yes: 'Resolved: Yes', no: 'Resolved: No', unresolved: 'Unresolved', void: 'Void' }[j.outcome]) + '</b>'
      + (cls === 'hit' ? ' <span>Halo was on the side that happened.</span>' : cls === 'miss' ? ' <span>Halo was on the other side.</span>' : cls === 'half' ? ' <span>Halo said 50%, which counts as half.</span>' : ' <span>Not scored.</span>')
      + '<p>' + esc(j.note || '') + (j.reason ? ' ' + esc(j.reason) : '') + '</p><p class="fc-jmeta">Judged ' + fcDate(j.judgedOn) + (FC_LADDER[j.ladderStep] ? ' from ' + FC_LADDER[j.ladderStep] : '')
      + (Array.isArray(j.sources) && j.sources.length ? ': ' + j.sources.map(s => fcLink(s && s.url, s && (s.name || s.url))).join(', ') : '') + '.'
      + (j.correctionOf ? ' <b>Corrected:</b> was ' + esc(j.oldOutcome || '') + ', now ' + esc(j.outcome) + ', after the primary source published a correction.' : '') + '</p></div>';
  }
  (FC.errata[f.batch] || []).filter(e => e.forecastId === f.id).forEach(e => { h += '<p class="fc-erratum"><b>Erratum, ' + fcDate(e.addedOn) + ':</b> ' + esc(e.note || '') + ' <span class="dim">The record above is unchanged.</span></p>'; });
  h += '<p class="fc-reason">' + esc(f.reason || '') + '</p>'
    + (fcEvidenceOk(f.evidence) ? '<details class="fc-more fc-evi"><summary>Show evidence</summary>' + evidenceHtml(f) + '</details>' : evidenceHtml(f))
    + '<details class="fc-more"><summary>How it will be judged, and the sources</summary>'
    + '<p>' + esc(f.yesIf || '') + '</p><p>' + esc(f.noIf || '') + '</p><ul class="plainlist">' + src(f.primarySource, 'Primary source') + src(f.backupSource, 'Backup source') + '</ul>'
    + '<p><b>Base rate.</b> ' + esc(f.baseRateHow || '') + '</p>'
    + (f.historyCheck && typeof f.historyCheck === 'object' ? '<p><b>History check.</b> ' + esc(f.historyCheck.series || '') + ', ' + fcDate(f.historyCheck.from) + ' to ' + fcDate(f.historyCheck.to) + ': a move that size in ' + esc(f.historyCheck.hits) + ' of ' + esc(f.historyCheck.periods) + ' past ' + esc(f.historyCheck.periodDays) + '-day periods. ' + fcLink(f.historyCheck.url, 'Official series') + (f.historyCheck.shorterReason ? ' ' + esc(f.historyCheck.shorterReason) : '') + '</p>' : '')
    + (Array.isArray(f.sources) && f.sources.length ? '<p><b>Research sources</b></p><ul class="plainlist">' + f.sources.map(s => '<li>' + fcLink(s && s.url, s && s.title) + (s && s.outlet ? ', ' + esc(s.outlet) : '') + (s && s.date ? ', ' + fcDate(s.date) : '') + '</li>').join('') + '</ul>' : '')
    + '<p class="fc-jmeta">Locked ' + esc(fcTime(f.lockedAt)) + ', method version ' + esc(f.methodVersion || 1) + '. Made once and never updated.</p></details>'
    + '<p class="fc-mark">Luke’s review: ' + (mark && FC_MARKS[mark] ? '<b>' + FC_MARKS[mark] + '</b>' : 'none yet') + ' <span class="dim">(never part of Halo’s score)</span></p>'
    + '<p class="fc-disc">' + esc(FC_DISCLAIMER) + '</p></article>';
  return h;
}
function listHtml(resolved) {
  const all = fcAll().filter(fcMatch).filter(x => resolved ? !!x.j : !x.j);
  let h = filterHtml();
  if (!all.length) {
    const any = fcAll().filter(x => resolved ? !!x.j : !x.j).length;
    return h + '<div class="fc-empty" role="status"><p>' + (any ? 'None match this filter.' : resolved ? 'Nothing has resolved yet. Each forecast is judged after its resolve-by date, and the score shows from the first resolution.' : 'No forecast is open right now.') + '</p></div>';
  }
  FC.batches.forEach(b => {
    const here = all.filter(x => x.b.batch === b.batch);
    if (!here.length) return;
    h += '<section class="fc-batch">' + batchHead(b) + '<div class="fc-grid">' + here.map(cardHtml).join('') + '</div></section>';
  });
  return h;
}

/* ---------- scorecard ---------- */
function scorecardHtml() {
  const all = fcAll(), sub = all.filter(fcMatch), rows = fcScoreOf(sub), s = fcSummary(rows);
  const filtered = FC.who !== 'all' || FC.type !== 'all';
  const few = filtered && s.n < 10;
  let h = filterHtml() + '<section class="fc-score" aria-label="Scorecard">';
  if (!s.n) h += '<div class="fc-head"><span class="eyebrow">Hit rate</span><b class="fc-big">Not available</b><p>Based on 0 forecasts. No forecast ' + (filtered ? 'in this filter ' : '') + 'has resolved yet. The score shows from the first resolution, always with “based on N”.</p></div>';
  else if (few) h += '<div class="fc-head"><span class="eyebrow">Hit rate</span><b class="fc-big">Too few yet</b><p>Based on ' + s.n + ' forecast' + (s.n > 1 ? 's' : '') + '. A split by country, Global, type or horizon is shown once at least 10 have resolved.</p></div>';
  else {
    h += '<div class="fc-head"><span class="eyebrow">Hit rate</span><b class="fc-big num">' + fcPct(s.hitRate) + '</b><p>of resolved forecasts were on the side that happened (a 50% forecast counts as half). <b>Based on ' + s.n + ' forecast' + (s.n > 1 ? 's' : '') + '.</b></p></div>'
      + '<div class="fc-brier"><p><b>Halo’s Brier ' + fcNum(s.brier) + ' vs base rate ' + fcNum(s.baseRateBrier) + '</b>' + (s.skill === null ? '' : ' &middot; skill ' + (s.skill > 0 ? '+' : '') + s.skill.toFixed(2) + (s.skill > 0 ? ' (Halo beat the base rate)' : ' (Halo did not beat the base rate)')) + ' &middot; a coin flip (always 50%) scores 0.25. Based on ' + s.n + '.</p>'
      + '<p class="dim">Brier score: the average gap between Halo’s probability and what happened, squared. 0 is perfect; lower is better. Skill: 1 − (Halo’s Brier ÷ the base rate’s Brier); above 0 means Halo beat the “lazy” forecast of how often this kind of thing has happened before.</p></div>';
  }
  h += calibHtml(fcCalibration(rows));
  const cnt = k => sub.filter(x => x.j && x.j.outcome === k);
  const unres = cnt('unresolved'), voids = cnt('void');
  h += '<div class="fc-counts"><p>' + sub.length + ' forecast' + (sub.length === 1 ? '' : 's') + ' made' + (filtered ? ' in this filter' : '') + ': ' + sub.filter(x => !x.j).length + ' open, ' + rows.length + ' scored, ' + unres.length + ' unresolved, ' + voids.length + ' void. Unresolved and void forecasts are not scored, and are listed here.</p>'
    + (unres.length ? '<p><b>Unresolved:</b> ' + unres.map(x => esc(x.f.id) + ' (' + esc(x.j.reason || '') + ')').join('; ') + '.</p>' : '')
    + (voids.length ? '<p><b>Void:</b> ' + voids.map(x => esc(x.f.id) + ' (' + esc(x.j.reason || '') + ')').join('; ') + '.</p>' : '');
  const vb = {}; all.forEach(x => { if (x.j && x.j.outcome === 'void') vb[x.b.batch] = (vb[x.b.batch] || 0) + 1; });
  Object.keys(vb).filter(b => vb[b] > 2).forEach(b => { h += '<p class="fc-warn">More than 2 forecasts were voided in the ' + esc(fcMonth(b)) + ' batch (' + vb[b] + ').</p>'; });
  h += '</div>';
  if (!filtered) h += splitsHtml(fcScoreOf(all)) + extrasHtml();
  h += '<p class="fc-disc">' + esc(FC_DISCLAIMER) + '</p></section>';
  h += '<section class="fc-fps"><h2>Batches and fingerprints</h2><div class="ttable"><table><thead><tr><th scope="col">Batch</th><th scope="col">Locked (UTC)</th><th scope="col">Forecasts</th><th scope="col">Fingerprint (SHA-256)</th><th scope="col">Review</th></tr></thead><tbody>'
    + FC.batches.map(b => { const rv = FC.reviews[b.batch], on = (rv && rv.reviewedOn) || b.reviewedOn; return '<tr><td>' + esc(fcMonth(b.batch)) + '</td><td>' + esc(fcTime(b.lockedAt)) + '</td><td class="num">' + (FC.items[b.batch] || []).length + '</td><td><code class="fc-code">' + esc(b.fingerprint || 'Not available') + '</code></td><td>' + (on ? 'Reviewed by Luke, ' + fcDate(on) : 'Awaiting review') + '</td></tr>'; }).join('')
    + '</tbody></table></div><p class="fc-linkp"><a href="#method/fc-check">Check it yourself: how to check a fingerprint</a></p></section>';
  return h;
}
function calibHtml(c) {
  if (!c.shown) return '<div class="fc-calib"><h2>Calibration</h2><p>Whether Halo’s 70% calls happen about 70% of the time. The chart appears once ' + c.needed + ' forecasts have resolved (now ' + c.n + ').</p></div>';
  const W = 520, H = 240, L = 44, B = 34, T = 12, R = 10, pw = W - L - R, ph = H - T - B, bw = pw / 10;
  let s = '<svg class="fc-chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Calibration chart: for each band of Halo’s probabilities, how often the forecasts came true">';
  [0, 0.25, 0.5, 0.75, 1].forEach(v => { const y = T + ph * (1 - v); s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '" class="fc-grid-l"/><text x="' + (L - 6) + '" y="' + (y + 4) + '" text-anchor="end" class="fc-ax">' + Math.round(v * 100) + '%</text>'; });
  s += '<line x1="' + L + '" y1="' + (T + ph) + '" x2="' + (W - R) + '" y2="' + T + '" class="fc-diag"/>';
  c.bands.forEach((b, i) => {
    const x = L + i * bw + 4;
    if (b.n) { const hgt = ph * b.rate; s += '<rect x="' + x + '" y="' + (T + ph - hgt) + '" width="' + (bw - 8) + '" height="' + Math.max(hgt, 1) + '" class="fc-bar' + (b.tooFew ? ' few' : '') + '"><title>' + b.band + ': ' + b.yes + ' of ' + b.n + ' came true' + (b.tooFew ? ' (too few)' : '') + '</title></rect>'; }
    s += '<text x="' + (x + (bw - 8) / 2) + '" y="' + (H - 18) + '" text-anchor="middle" class="fc-ax">' + (i * 10) + '</text>' + (b.n && b.tooFew ? '<text x="' + (x + (bw - 8) / 2) + '" y="' + (H - 4) + '" text-anchor="middle" class="fc-ax">too few</text>' : '');
  });
  s += '</svg>';
  return '<div class="fc-calib"><h2>Calibration</h2><p>Each bar is how often forecasts in that band came true; the diagonal is perfect calibration. Faded bars have fewer than 5 forecasts. Based on ' + c.n + '.</p>' + s
    + '<div class="ttable"><table class="fc-caltab"><thead><tr><th scope="col">Halo said</th><th scope="col">Came true</th><th scope="col">N</th></tr></thead><tbody>'
    + c.bands.map(b => '<tr' + (b.tooFew ? ' class="few"' : '') + '><td>' + b.band + '</td><td class="num">' + (b.rate === null ? 'Not available' : fcPct(b.rate)) + '</td><td class="num">' + b.n + (b.tooFew ? ' (too few)' : '') + '</td></tr>').join('') + '</tbody></table></div></div>';
}
function splitsHtml(rows) {
  const grp = (title, keyFn, labels) => {
    const g = {}; rows.forEach(r => { const k = keyFn(r.f); (g[k] = g[k] || []).push(r); });
    const ks = Object.keys(g).sort((a, b) => String(labels[a] || a).localeCompare(String(labels[b] || b)));
    if (!ks.length) return '';
    return '<tr class="fc-sgrp"><th colspan="4" scope="colgroup">' + title + '</th></tr>' + ks.map(k => { const s = fcSummary(g[k]); return '<tr><td>' + esc(labels[k] || k) + '</td>' + (s.n >= 10 ? '<td class="num">' + fcPct(s.hitRate) + '</td><td class="num">' + fcNum(s.brier) + ' vs ' + fcNum(s.baseRateBrier) + '</td>' : '<td colspan="2" class="dim">too few yet</td>') + '<td class="num">' + s.n + '</td></tr>'; }).join('');
  };
  const body = grp('By country', f => f.scope === 'global' ? 'GLB' : f.country, Object.assign({ GLB: 'Global' }, FC_COUNTRIES)) + grp('By type', f => f.type, FC_TYPES) + grp('By horizon', fcBand, {});
  if (!body) return '';
  return '<div class="fc-splits"><h2>Splits</h2><p>Each split is shown only where at least 10 have resolved.</p><div class="ttable"><table><thead><tr><th scope="col">Group</th><th scope="col">Hit rate</th><th scope="col">Brier vs base rate</th><th scope="col">Based on N</th></tr></thead><tbody>' + body + '</tbody></table></div></div>';
}
function extrasHtml() {
  const c = FC.card || {}; let h = '';
  const crowd = c.crowd && typeof c.crowd === 'object' ? Object.values(c.crowd).filter(x => x && x.shown && x.n) : [];
  if (crowd.length) h += '<div class="fc-crowd"><h2>Against the crowd</h2>' + crowd.map(x => '<p>On the ' + x.n + ' questions ' + esc(x.name) + ' also asked: Halo’s Brier ' + fcNum(x.haloBrier) + ' vs ' + esc(x.name) + ' ' + fcNum(x.crowdBrier) + '. Based on ' + x.n + '.</p>').join('') + '</div>';
  const n = c.lukeNudges;
  if (n && n.shown && typeof n.rightShare === 'number') h += '<div class="fc-nudge"><h2>Luke’s nudges</h2><p>When Luke marked “I’d go higher” or “I’d go lower”, the nudge pointed the right way ' + fcPct(n.rightShare) + ' of the time. Based on ' + n.resolvedNudges + '. His marks are never part of Halo’s score.</p></div>';
  return h;
}

/* ---------- Method: the rulebook (METHOD.md) and the Check it yourself box ---------- */
function fcMd(md) {
  const inline = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<i>$2</i>');
  const lines = String(md || '').split('\n'); let h = '', i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (/^#{1,6} /.test(l)) { const n = Math.min(l.match(/^#+/)[0].length + 1, 4); h += '<h' + n + '>' + inline(l.replace(/^#+ /, '')) + '</h' + n + '>'; i++; continue; }
    if (/^---\s*$/.test(l)) { h += '<hr>'; i++; continue; }
    if (/^\|/.test(l)) {
      const rows = []; while (i < lines.length && /^\|/.test(lines[i])) { rows.push(lines[i]); i++; }
      const cells = r => r.replace(/^\||\|$/g, '').split('|').map(c => c.trim());
      h += '<div class="ttable"><table><thead><tr>' + cells(rows[0]).map(c => '<th scope="col">' + inline(c) + '</th>').join('') + '</tr></thead><tbody>'
        + rows.slice(2).map(r => '<tr>' + cells(r).map(c => '<td>' + inline(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
      continue;
    }
    if (/^\s*(- |\d+\. )/.test(l)) {
      const ordered = /^\s*\d+\. /.test(l), items = [];
      while (i < lines.length && (/^\s*(- |\d+\. )/.test(lines[i]) || (/^\s{2,}\S/.test(lines[i]) && items.length))) {
        if (/^\s*(- |\d+\. )/.test(lines[i]) && !/^\s{2,}(- |\d+\. )/.test(lines[i])) items.push(lines[i].replace(/^\s*(- |\d+\. )/, ''));
        else items[items.length - 1] += ' ' + lines[i].trim().replace(/^(- |\d+\. )/, '• ');
        i++;
      }
      h += (ordered ? '<ol class="plainlist">' : '<ul class="plainlist">') + items.map(x => '<li>' + inline(x) + '</li>').join('') + (ordered ? '</ol>' : '</ul>');
      continue;
    }
    if (!l.trim()) { i++; continue; }
    const para = []; while (i < lines.length && lines[i].trim() && !/^(#|\||---|\s*- |\s*\d+\. )/.test(lines[i])) { para.push(lines[i].trim()); i++; }
    h += '<p>' + inline(para.join(' ')) + '</p>';
  }
  return h;
}
function perBatchHtml() {
  if (!FC.batches.length) return '<p class="dim">No batch has been made yet, so there is nothing to check yet. Each batch will be listed here with its files and links.</p>';
  return '<div class="fc-perbatch">' + FC.batches.map(b => {
    const id = esc(b.batch), v = FC.verify[b.batch];
    const archive = 'https://web.archive.org/web/*/' + SITE + 'batches/' + b.batch + '.json';
    return '<h3>' + esc(fcMonth(b.batch)) + ' batch</h3><ul class="plainlist">'
      + '<li>Batch file: <a href="batches/' + id + '.json">batches/' + id + '.json</a> &middot; fingerprint file: <a href="batches/' + id + '.sha256">batches/' + id + '.sha256</a></li>'
      + '<li>Published fingerprint: <code class="fc-code">' + esc(b.fingerprint || 'Not available') + '</code></li>'
      + '<li>Check it: <code>sha256sum ' + id + '.json</code> (or any online SHA-256 tool) and compare.</li>'
      + '<li><a href="' + esc(REPO + '/commits/main/batches/' + b.batch + '.json') + '" target="_blank" rel="noreferrer noopener">Commit history of this file on GitHub &#8599;</a></li>'
      + '<li><a href="' + esc(archive) + '" target="_blank" rel="noreferrer noopener">Internet Archive copies of this file &#8599;</a></li>'
      + '<li class="' + (b.fingerprintMatches === false ? 'fc-match bad' : '') + '">' + (b.fingerprintMatches === true ? 'The stored batch matches its batch-day fingerprint.' : b.fingerprintMatches === false ? 'WARNING: the stored batch does NOT match its batch-day fingerprint.' : 'Whether the stored batch matches its batch-day fingerprint is not available.') + '</li>'
      + (v ? '<li>' + (v.state === 'ok' ? 'Your browser has just re-worked the fingerprint from the file and it matches the published one.' : v.state === 'differs' ? '<b>Your browser worked out a different fingerprint from the file than the one published.</b>' : 'Your browser could not re-work this fingerprint.') + '</li>' : '')
      + '</ul>';
  }).join('') + '</div>';
}
function methodHtml() {
  const md = FC.method;
  return '<section class="fc-method"><p class="banner fc-simline">' + esc(FC_SIM_LINE) + '</p>'
    + '<div class="fc-check" id="fc-check" tabindex="-1"><h2>Check it yourself</h2><p>Each batch is locked with a fingerprint: a long code worked out from the whole file. If one comma changed, the code would be completely different. You can check any batch in a minute.</p><ol class="plainlist">'
    + '<li>Download the batch file (<code>batches/&lt;batch&gt;.json</code>) as it is; do not open and re-save it.</li>'
    + '<li>Work out its SHA-256 fingerprint: <code>sha256sum 2027-01.json</code> on Linux, <code>shasum -a 256 2027-01.json</code> on a Mac, or <code>Get-FileHash 2027-01.json</code> in Windows PowerShell. Any online SHA-256 tool works too.</li>'
    + '<li>Compare it with the published fingerprint (<code>batches/&lt;batch&gt;.sha256</code>, and the Scorecard tab).</li>'
    + '<li>The commit history on GitHub shows when each file was added and that it was never changed. The Internet Archive holds independent copies with their own dates.</li></ol>'
    + '<p>The evidence pack (the ladder, the Country risk reading, the evidence items, assumptions and what would change it) is inside the fingerprinted file, so it cannot be added to or improved after the batch is locked.</p>'
    + perBatchHtml() + '</div>'
    + '<div class="fc-rules"><h2>The rulebook</h2><p class="dim">This is the rulebook itself, exactly as declared before any forecast was made. A rule change is a new, dated version at the bottom; every forecast is judged and scored under the version it was made under.</p>'
    + (md === null && FC.status === 'loading' ? '<p>Opening the rulebook…</p>' : md ? fcMd(md) : '<p>The rulebook could not be opened just now. It is the file <code>METHOD.md</code> in the repository.</p>') + '</div>'
    + '<p class="fc-disc">' + esc(FC_DISCLAIMER) + '</p></section>';
}
function byHtml() {
  return '<aside class="fc-by" aria-label="Built by Luke"><span class="eyebrow">Built by ' + esc(FC_BY.name) + '</span><p>' + esc(FC_BY.bio) + '</p><p class="fc-credit">' + esc(FC_CREDIT) + ' Halo makes, locks and judges every forecast by its published rules. ' + esc(FC_BY.short) + ' may review a batch after it is locked; the badge on each batch shows whether he has, and a review never changes a forecast.</p>'
    + '<div class="links">' + (fcUrl(FC_BY.linkedin) ? '<a href="' + esc(FC_BY.linkedin) + '" target="_blank" rel="noreferrer noopener">' + ICON.linkedin + ' LinkedIn</a>' : '')
    + (fcUrl(FC_BY.substack) ? '<a href="' + esc(FC_BY.substack) + '" target="_blank" rel="noreferrer noopener">' + ICON.book + ' Substack</a>' : '')
    + '<a href="mailto:' + esc(FC_BY.email) + '">' + ICON.mail + ' Email</a>' + (fcUrl(FC_BY.cv) ? '<a href="' + esc(FC_BY.cv) + '" target="_blank" rel="noreferrer noopener">' + ICON.book + ' CV</a>' : '') + '</div>'
    + '<p class="dim">' + esc(FC_BY.email) + '</p></aside>';
}

/* ---------- drawing, routing, events ---------- */
function rename(root) {   // the name comes from brand.json (D-BRAND): only the plain word "Halo" in text is swapped
  const name = FC.brand.siteName;
  if (!name || name === 'Halo') return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
  const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
  nodes.forEach(n => { const p = n.parentNode && n.parentNode.nodeName; if (p === 'CODE' || p === 'SCRIPT' || p === 'STYLE') return; if (/\bHalo\b/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/\bHalo(?!-)\b/g, name); });
}
function render() {
  const app = document.getElementById('app'), openIds = [];
  app.querySelectorAll('details[open]').forEach(d => { const c = d.closest('article'); if (c) openIds.push(c.id + '|' + (d.classList.contains('fc-evi') ? 'e' : 'j')); });
  const keep = document.activeElement && document.activeElement.getAttribute && document.activeElement.getAttribute('data-in');
  app.innerHTML = pageHtml();
  openIds.forEach(k => { const [id, t] = k.split('|'); const c = document.getElementById(id); if (c) { const d = c.querySelector(t === 'e' ? 'details.fc-evi' : 'details.fc-more:not(.fc-evi)'); if (d) d.open = true; } });
  if (keep) { const el = app.querySelector('[data-in="' + keep + '"]'); if (el) el.focus(); }
  document.getElementById('logo').innerHTML = logoHtml();
  document.getElementById('logo').setAttribute('aria-label', FC.brand.siteName + ' Forecasts, home');
  document.getElementById('foot').innerHTML = '<p>' + esc(FC_DISCLAIMER) + '</p><p>This record will move into Halo when Halo launches publicly.</p>'
    + '<p>The files behind this page are public in the <a href="' + esc(REPO) + '" target="_blank" rel="noreferrer noopener">halo-forecasts repository &#8599;</a>.</p>';
  rename(document.body);
  document.title = 'Forecasts · ' + FC.brand.siteName;
}
function route() {
  const h = String(location.hash || '').replace(/^#/, '').split('/'), tab = h[0];
  const was = FC.tab;
  FC.tab = FC_TABS.some(t => t[0] === tab) ? tab : 'open';
  render();
  if (h[1] && /^[\w-]+$/.test(h[1])) { const el = document.getElementById(h[1]); if (el) { el.scrollIntoView({ block: 'start' }); el.focus({ preventScroll: true }); } }
  else if (was !== FC.tab) window.scrollTo(0, 0);
}
document.addEventListener('click', ev => {
  const t = ev.target.closest && ev.target.closest('[data-tab],[data-reload]');
  if (!t) return;
  if (t.hasAttribute('data-reload')) { load(); return; }
  location.hash = '#' + t.getAttribute('data-tab');
});
document.addEventListener('change', ev => {
  const t = ev.target; const k = t && t.getAttribute && t.getAttribute('data-in');
  if (k === 'who') { FC.who = t.value; render(); } else if (k === 'type') { FC.type = t.value; render(); }
});
window.addEventListener('hashchange', route);
FC.tab = (FC_TABS.find(t => t[0] === String(location.hash || '').replace(/^#/, '').split('/')[0]) || ['open'])[0];
load().then(() => { if (/#method\/[\w-]+/.test(location.hash)) route(); });
})();
