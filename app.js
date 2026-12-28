'use strict';
/* Line icons from Lucide (lucide.dev, ISC licence), stored inline as path data. */
const ICONS = {
 "utensils": "M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2zm0 0v7",
 "martini": "M12 12 4.207 4.207A.707.707 0 0 1 4.707 3h14.586a.707.707 0 0 1 .5 1.207zM12 12v10M7 22h10",
 "music": "M21 16V3a1 1 0 0 0-1.28-.96l-10 2.917a1 1 0 0 0-.72.96V19M15 16a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M3 19a3 3 0 1 0 6 0a3 3 0 1 0 -6 0",
 "shirt": "M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23",
 "camera": "M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4zM9 13a3 3 0 1 0 6 0a3 3 0 1 0 -6 0",
 "disc": "M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0M6 12c0-1.7.7-3.2 1.8-4.2M10 12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M18 12c0 1.7-.7 3.2-1.8 4.2",
 "bag": "M16 10a4 4 0 0 1-8 0M3.103 6.034h17.794M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z",
 "landmark": "M10 18v-7M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949zM14 18v-7M18 18v-7M3 22h18M6 18v-7",
 "map": "M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0zM15 5.764v15M9 3.236v15",
 "star": "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z",
 "bed": "M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4M12 4v6M2 18h20",
 "key": "M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4zM16 7.5a0.5 0.5 0 1 0 1 0a0.5 0.5 0 1 0 -1 0",
 "sparkles": "M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594zM20 2v4M22 4h-4M2 20a2 2 0 1 0 4 0a2 2 0 1 0 -4 0",
 "moon": "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"
};
const icon = name => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[name]}"/></svg>`;

/* Filter groups: each chip, its pin colour and icon, and the place categories it covers. */
const GROUPS = {
  food: ['Food', 'utensils', '#e8590c', ['food']],
  nightlife: ['Nightlife', 'martini', '#9c36b5', ['bars', 'nightlife']],
  music: ['Live music', 'music', '#1864ab', ['music']],
  vintage: ['Vintage & thrift', 'shirt', '#0b7285', ['vintage', 'shop']],
  camera: ['Cameras', 'camera', '#343a40', ['camera']],
  records: ['Records & books', 'disc', '#8b4a2b', ['records']],
  markets: ['Markets', 'bag', '#c27700', ['markets']],
  culture: ['Culture', 'landmark', '#2b8a3e', ['culture', 'museum', 'sights', 'daytrip', 'hotspring']],
  areas: ['Areas', 'map', '#3b5bdb', ['neighborhood']]
};
const groupOf = cat => Object.keys(GROUPS).find(g => GROUPS[g][3].includes(cat)) || 'culture';
const KINDS = { cool: ['Cool area', '#0c8577'], night: ['Nightlife area', '#a61e8c'] };
const $ = s => document.querySelector(s);
const abs = p => new URL(p, location.href).href;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const DATA = 'city-data-v1';

let cities, city, map, markers = new Map(), selected = null, metroFC = null, popup = null;
let areaPage = null, essentials = false, topOnly = false, query = '', me = null;
let favs = new Set(load('favs', [])), stays = load('stays', []), only = null, favOnly = false;
let eaten = new Set(load('eaten', []));
const blobs = {};

/* ---------- offline tiles ---------- */
const protocol = new pmtiles.Protocol();
maplibregl.addProtocol('pmtiles', protocol.tile);
const ver = id => cities.find(c => c.id === id)?.v || 1;
const tileUrl = id => abs(`data/${id}.pmtiles?v=${ver(id)}`);
const metroUrl = id => abs(`data/${id}-metro.json?v=${ver(id)}`);
async function cached(url) {
  if (!('caches' in window)) return null;
  return (await caches.open(DATA)).match(url);
}
function addSource(id) {
  const net = new pmtiles.FetchSource(tileUrl(id));
  protocol.add(new pmtiles.PMTiles({
    getKey: () => id,
    async getBytes(offset, length, signal, etag) {
      const b = blobs[id];
      return b ? { data: await b.slice(offset, offset + length).arrayBuffer() } : net.getBytes(offset, length, signal, etag);
    }
  }));
}

/* ---------- GCJ-02 (mainland map apps) ---------- */
function gcj(lat, lng) {
  const a = 6378245, ee = 0.00669342162296594323, P = Math.PI;
  if (lng < 72.004 || lng > 137.8347 || lat < 0.8293 || lat > 55.8271) return [lat, lng];
  const x = lng - 105, y = lat - 35;
  const w = v => (20 * Math.sin(6 * v * P) + 20 * Math.sin(2 * v * P)) * 2 / 3;
  let dLat = -100 + 2*x + 3*y + 0.2*y*y + 0.1*x*y + 0.2*Math.sqrt(Math.abs(x)) + w(x)
    + (20*Math.sin(y*P) + 40*Math.sin(y/3*P)) * 2/3 + (160*Math.sin(y/12*P) + 320*Math.sin(y*P/30)) * 2/3;
  let dLng = 300 + x + 2*y + 0.1*x*x + 0.1*x*y + 0.1*Math.sqrt(Math.abs(x)) + w(x)
    + (20*Math.sin(x*P) + 40*Math.sin(x/3*P)) * 2/3 + (150*Math.sin(x/12*P) + 300*Math.sin(x/30*P)) * 2/3;
  const rad = lat / 180 * P, magic = 1 - ee * Math.sin(rad) ** 2, sq = Math.sqrt(magic);
  dLat = dLat * 180 / ((a * (1 - ee)) / (magic * sq) * P);
  dLng = dLng * 180 / (a / sq * Math.cos(rad) * P);
  return [lat + dLat, lng + dLng];
}

function mapLinks(p) {
  const ios = /iPhone|iPad|Macintosh/.test(navigator.userAgent);
  const q = encodeURIComponent(p.local || p.name);
  return city.maps.map(kind => {
    const mainland = city.maps.includes('amap');
    const [la, ln] = mainland ? gcj(p.lat, p.lng) : [p.lat, p.lng];
    const ll = `${la.toFixed(6)},${ln.toFixed(6)}`;
    if (kind === 'amap') return ['Amap', `${ios ? 'iosamap' : 'androidamap'}://viewMap?sourceApplication=citymaps&poiname=${q}&lat=${la.toFixed(6)}&lon=${ln.toFixed(6)}&dev=0`];
    if (kind === 'apple') return ['Apple Maps', `${ios ? 'maps://' : 'https://maps.apple.com/'}?ll=${ll}&q=${q}`];
    if (kind === 'naver') return ['Naver Map', `nmap://place?lat=${p.lat}&lng=${p.lng}&name=${q}&appname=citymaps`];
    return ['Google Maps', `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`];
  });
}

function nearest(p) {
  if (!metroFC) return '';
  let best, bd = Infinity;
  for (const f of metroFC.features) {
    if (f.geometry.type !== 'Point' || !f.properties.name) continue; // stations, not exits or districts
    const [ln, la] = f.geometry.coordinates;
    const d = Math.hypot((ln - p.lng) * Math.cos(p.lat * Math.PI / 180), la - p.lat) * 111320;
    if (d < bd) { bd = d; best = f.properties; }
  }
  if (!best) return '';
  return `${best.en || best.name} · ${bd < 1000 ? Math.round(bd / 10) * 10 + ' m' : (bd / 1000).toFixed(1) + ' km'}`;
}

/* Each stay, plus its check-in desk when that is somewhere else. */
function cityStays() {
  const out = [];
  stays.filter(s => s.city === city.id).sort((a, b) => String(a.checkin).localeCompare(String(b.checkin))).forEach((s, i) => {
    const stay = { ...s, id: 'stay-' + i, local: s.localName || s.name };
    out.push(stay);
    if (s.checkinPlace) stay.desk = { ...s.checkinPlace, id: 'stay-' + i + '-desk', local: s.checkinPlace.localName || s.checkinPlace.name };
  });
  return out;
}
const stayPoints = () => cityStays().flatMap(s => s.desk ? [s, s.desk] : [s]);
const isTonight = s => { const d = today(city); return s.checkin <= d && d < s.checkout; };
const shortDate = d => d ? new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }) : '?';
const cityDays = c => [...new Set([...c.places, ...(c.eat || [])].map(p => p.day).filter(Boolean))].sort();
const today = c => new Intl.DateTimeFormat('en-CA', { timeZone: c.tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const dayLabel = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric', timeZone: 'UTC' });
const pinnable = p => Number.isFinite(p.lat) && Number.isFinite(p.lng);

const phone = matchMedia('(max-width:799px) and (orientation:portrait), (max-width:559px)');
const sheet = $('#sheet');
let size = 'peek';
/* peek shows every filter chip; the list opens above it */
const peekPx = () => $('#grip').offsetHeight + $('#find').offsetHeight + $('#chips').offsetHeight;
const sheetPx = s => s === 'peek' ? peekPx() : s === 'half' ? Math.max(innerHeight * 0.6, peekPx() + 170) : innerHeight - $('#top').offsetHeight - 8;
const pad = () => phone.matches ? { top: $('#top').offsetHeight, bottom: Math.min(sheetPx(size), innerHeight * 0.6), left: 0, right: 0 } : { top: 0, bottom: 0, left: 0, right: 0 };
function setSize(s) {
  size = s;
  sheet.dataset.size = s;
  sheet.style.setProperty('--sheet', sheetPx(s) + 'px');
}
function layout() {
  document.body.style.setProperty('--top', $('#top').offsetHeight + 'px');
  setSize(size);
  if (map) { map.resize(); map.setPadding(pad()); }
}
/* ---------- what is shown ---------- */
let areas = [];
const EMPTY = { type: 'FeatureCollection', features: [] };
const cityAreas = () => areas.filter(f => f.properties.city === city.id);
const faved = id => favs.has(city.id + '/' + id);
/* An outline that stands for one of my places shares its id, so the star carries over. */
const areaKey = f => f.properties.pick || 'a-' + f.properties.id;
const outlined = () => new Set(cityAreas().map(f => f.properties.pick).filter(Boolean));
const fold = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const matches = (...texts) => !query || fold(texts.join(' ')).includes(query);
const narrowed = () => !!(only || favOnly || topOnly || query);
const visible = () => city.places.filter(p => (!only || groupOf(p.cat) === only) && (!favOnly || faved(p.id)) && (!topOnly || p.top)
  && matches(p.name, p.local, p.roman, p.why, GROUPS[groupOf(p.cat)][0]));
/* Kilometres from me, when location is on and I am in this city. */
function away(p) {
  if (!me || !pinnable(p)) return null;
  const km = Math.hypot((p.lng - me[0]) * Math.cos(me[1] * Math.PI / 180), p.lat - me[1]) * 111.32;
  return km < 60 ? km : null;
}
const rank = p => p.top ? 0 : p.extra ? 2 : 1;
const ordered = list => [...list].sort((a, b) => (away(a) ?? 1e9) - (away(b) ?? 1e9) || rank(a) - rank(b));
const shownAreas = () => areaPage ? [areaPage] : (only && only !== 'areas') || topOnly ? [] : cityAreas().filter(f => (!favOnly || faved(areaKey(f))) && matches(f.properties.name, f.properties.local, f.properties.why));
/* Is a place inside an area's outline, or within about 120 m of its edge? */
function inArea(p, f) {
  const ring = f.geometry.coordinates[0], k = Math.cos(p.lat * Math.PI / 180);
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, ay] = ring[i], [bx, by] = ring[j];
    if ((ay > p.lat) !== (by > p.lat) && p.lng < (bx - ax) * (p.lat - ay) / (by - ay) + ax) inside = !inside;
    const dx = (bx - ax) * k, dy = by - ay, t = Math.max(0, Math.min(1, ((p.lng - ax) * k * dx + (p.lat - ay) * dy) / (dx * dx + dy * dy || 1)));
    if (Math.hypot((p.lng - ax) * k - t * dx, p.lat - ay - t * dy) < 0.0011) return true;
  }
  return inside;
}
const spotsIn = f => city.places.filter(p => pinnable(p) && groupOf(p.cat) !== 'areas' && inArea(p, f));
const pinPlaces = () => { if (areaPage) return spotsIn(areaPage); const hide = outlined(); return visible().filter(p => pinnable(p) && !hide.has(p.id)); };
const point = (lng, lat, properties = {}) => ({ type: 'Feature', properties, geometry: { type: 'Point', coordinates: [lng, lat] } });
const collection = features => ({ type: 'FeatureCollection', features });
const pinData = () => collection(pinPlaces().map(p => point(p.lng, p.lat, { id: p.id, name: p.name, icon: groupOf(p.cat) + (p.top ? '-top' : ''), pick: p.top ? 2 : p.extra ? 0 : 1 })));
const areaData = () => collection(shownAreas());
const areaPoints = () => collection(shownAreas().map(f => point(...f.properties.centre, f.properties)));

/* ---------- selection ---------- */
const card = id => document.querySelector(`#panel [data-id="${CSS.escape(id)}"]`);
function areaPopup(f) {
  const q = f.properties;
  popup?.remove();
  popup = new maplibregl.Popup({ closeButton: false, maxWidth: '240px', offset: 6 }).setLngLat(q.centre)
    .setHTML(`<b>${esc(q.name)}</b><span style="color:${KINDS[q.kind][1]}">${KINDS[q.kind][0]}</span><p>${esc(q.why)}</p><button class="explore">What’s here</button>`).addTo(map);
  popup.getElement().querySelector('.explore').onclick = () => openArea(f);
}
/* from: 'map' scrolls the list to the card, 'list' flies the map to the place */
function select(id, from) {
  selected = id;
  popup?.remove();
  for (const [k, m] of markers) m.getElement().classList.toggle('sel', k === id);
  for (const el of document.querySelectorAll('#panel [data-id]')) el.classList.toggle('sel', el.dataset.id === id);
  const area = cityAreas().find(f => areaKey(f) === id);
  const p = city.places.find(x => x.id === id) || stayPoints().find(x => x.id === id);
  const at = !area && p && pinnable(p) ? [p.lng, p.lat] : null;
  map.getSource('sel')?.setData(at && !markers.has(id) ? point(...at) : EMPTY);
  map.setFilter('area-sel', ['==', ['get', 'id'], area?.properties.id || '']);
  if (from === 'map') {
    if (phone.matches && size === 'peek') setSize('half');
    setTimeout(() => card(id)?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 240);
    if (area) areaPopup(area);
    else if (at) map.easeTo({ center: at, padding: pad() });
  } else if (from === 'list' && (at || area)) {
    if (phone.matches && size === 'full') setSize('half');
    if (area) {
      const [w, s, e, n] = area.properties.bbox;
      map.setPadding(pad());
      map.fitBounds([[w, s], [e, n]], { padding: 40, maxZoom: 15.5 });
      areaPopup(area);
    } else map.flyTo({ center: at, zoom: Math.max(map.getZoom(), 15.5), padding: pad() });
  }
}

let drag = null;
$('#grip').addEventListener('pointerdown', e => {
  drag = { y: e.clientY, h: sheet.offsetHeight, moved: false, last: [e.clientY, e.timeStamp], speed: 0 };
  e.target.closest('#grip').setPointerCapture(e.pointerId);
});
$('#grip').addEventListener('pointermove', e => {
  if (!drag) return;
  const h = drag.h + drag.y - e.clientY;
  const [ly, lt] = drag.last;
  if (e.timeStamp > lt) drag.speed = (ly - e.clientY) / (e.timeStamp - lt); // px per ms, upward positive
  drag.last = [e.clientY, e.timeStamp];
  if (Math.abs(e.clientY - drag.y) > 6) drag.moved = true;
  if (!drag.moved) return;
  sheet.classList.add('dragging');
  sheet.style.setProperty('--sheet', Math.max(sheetPx('peek'), Math.min(h, sheetPx('full'))) + 'px');
});
const endDrag = e => {
  if (!drag) return;
  const sizes = ['peek', 'half', 'full'], h = sheet.offsetHeight;
  sheet.classList.remove('dragging');
  const flick = drag.moved && e.timeStamp - drag.last[1] < 80 && Math.abs(drag.speed) > 0.5;
  // a quick flick goes one step that way; a slow drag settles at the nearest size
  if (flick) setSize(sizes[Math.max(0, Math.min(2, sizes.indexOf(size) + Math.sign(drag.speed)))]);
  else if (drag.moved) setSize(sizes.reduce((a, b) => Math.abs(sheetPx(b) - h) < Math.abs(sheetPx(a) - h) ? b : a));
  else setSize(sizes[(sizes.indexOf(size) + 1) % 3]);
  drag = null;
  map?.setPadding(pad());
};
$('#grip').addEventListener('pointerup', endDrag);
$('#grip').addEventListener('pointercancel', endDrag);
$('#grip').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSize(size === 'peek' ? 'half' : size === 'half' ? 'full' : 'peek'); } });

/* ---------- list ---------- */
const same = (x, y) => String(x).toLowerCase().replace(/\s/g, '') === String(y).toLowerCase().replace(/\s/g, '');
const metroLine = p => { const m = pinnable(p) ? nearest(p) : ''; return m ? `<div class="metro">Ⓜ ${esc(m)}</div>` : ''; };
const star = id => `<button class="star" data-act="star" aria-label="Save" aria-pressed="${faved(id)}">${icon('star')}</button>`;
function cardHTML({ more = '', id, color, icon: ic, name, local, why, at, links: l, note, warn, top }) {
  return `<li class="card" data-id="${esc(id)}" style="--c:${color}">
    <div class="head"><span class="ic">${icon(ic)}</span><div class="who">${top ? `<span class="top">${icon('star')}Top pick</span>` : ''}<h2>${esc(name)}</h2>${same(name, local) ? '' : `<div class="local">${esc(local)}</div>`}</div>${star(id)}</div>
    <p class="why">${esc(why)}</p>${away(at) === null ? '' : `<div class="metro">${away(at) < 1 ? Math.round(away(at) * 100) * 10 + ' m' : away(at).toFixed(1) + ' km'} from you</div>`}${metroLine(at)}
    <div class="actions">${links(l)}<button data-act="copy">Copy name</button></div>
    ${warn ? `<div class="warnline">${esc(warn)}</div>` : ''}
    <div class="note">${note}</div></li>`;
}
const source = url => /^https?:/.test(url || '') ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">source</a>` : '';
function placeCard(p) {
  const g = GROUPS[groupOf(p.cat)];
  const note = [p.approx && 'approximate pin', p.extra && 'not checked', !pinnable(p) && 'no pin', p.status === 'check' && !p.extra && 'check first',
    p.maybe && 'maybe', p.day && 'planned ' + dayLabel(p.day)].filter(Boolean).map(esc);
  const extra = [p.address, p.hours && 'Hours: ' + p.hours].filter(Boolean).map(esc);
  return cardHTML({ top: p.top, id: p.id, color: g[2], icon: g[1], name: p.name, local: p.local, why: p.why, at: p,
    links: pinnable(p) && !p.approx ? mapLinks(p) : addressLinks(p),
    warn: [p.status === 'closed' && 'Closed on your day.', p.statusNote].filter(Boolean).join(' '),
    note: [...extra, ...note, source(p.source)].filter(Boolean).join(' · ') });
}
function areaCard(f) {
  const q = f.properties, [lng, lat] = q.centre, at = { lat, lng, local: q.local };
  return cardHTML({ id: areaKey(f), color: KINDS[q.kind][1], icon: q.kind === 'night' ? 'moon' : 'sparkles', name: q.name, local: q.local, why: q.why, at,
    links: addressLinks(at), note: `${KINDS[q.kind][0]} · rough outline`, more: `<button class="explore" data-act="page">What’s here (${spotsIn(f).length})</button>` });
}
/* One neighbourhood: what it is like and the mapped spots inside it. */
function areaPageHTML(f) {
  const q = f.properties, spots = spotsIn(f), [lng, lat] = q.centre;
  const groups = Object.entries(GROUPS).map(([g, [text]]) => [text, spots.filter(p => groupOf(p.cat) === g)]).filter(([, l]) => l.length);
  return `<li class="page"><button data-act="back">Back to all areas</button>
    <h2>${esc(q.name)}</h2><div class="local">${esc(q.local)} · ${KINDS[q.kind][0]}</div><p>${esc(q.about || q.why)}</p>
    <div class="actions">${links(addressLinks({ lat, lng, local: q.local }))}</div></li>`
    + (groups.map(([text, l]) => `<li><h3>${text}</h3></li>` + l.map(placeCard).join('')).join('') || '<li class="empty">No mapped spots inside this area yet.</li>');
}
function openArea(f) {
  areaPage = f; essentials = false; selected = null; popup?.remove();
  chips(); render(); setSize('half'); fit(); $('#panel').scrollTop = 0;
}
/* Metro, payment, emergency numbers and phrases for the city. */
function essentialsHTML(e) {
  const src = u => u ? `<a href="${esc(u)}">official source</a>` : 'general advice, not checked against an official page';
  const list = (title, l, u) => `<li class="page"><h3>${title}</h3>${l.map(t => `<p>${esc(t)}</p>`).join('')}<div class="note">${src(u)}</div></li>`;
  return `<li class="page"><button data-act="back">Back to the list</button><h2>${esc(city.name)} essentials</h2></li>
    <li class="page"><h3>Emergency</h3>${e.emergency.map(([n, t]) => `<a class="btn call" href="tel:${t}"><span>${esc(n)}</span><b>${t}</b></a>`).join('')}<div class="note">${src(e.emergencySource)}</div></li>`
    + list('Metro', e.metro, e.metroSource) + list('Paying', e.pay, e.paySource)
    + `<li class="page"><h3>Phrases (${e.phraseNote})</h3>${e.phrases.map(([en, local, roman]) => `<div class="phrase"><small>${esc(en)}</small><b lang="${city.id === 'seoul' ? 'ko' : city.id === 'hongkong' ? 'zh-HK' : 'zh-CN'}">${esc(local)}</b><i>${esc(roman)}</i></div>`).join('')}</li>`;
}
async function showEssentials() {
  const data = await getJson('essentials.json');
  essentials = true; areaPage = null; selected = null; popup?.remove();
  render(); setSize('full'); $('#sheet').classList.add('reading'); $('#list').innerHTML = essentialsHTML(data[city.id]); $('#panel').scrollTop = 0;
}

function render() {
  const items = visible(), hide = outlined();
  markers.forEach(m => m.remove());
  markers = new Map();
  const plain = !narrowed() && !areaPage && !essentials; // anything narrower shows just that, apart from the bed pins
  for (const p of stayPoints()) if (pinnable(p)) {
    const el = document.createElement('div');
    el.className = 'house' + (p.approx ? ' approx' : '');
    el.innerHTML = icon(p.id.endsWith('desk') ? 'key' : 'bed');
    el.title = p.local;
    el.addEventListener('click', e => { e.stopPropagation(); select(p.id, 'map'); });
    markers.set(p.id, new maplibregl.Marker({ element: el }).setLngLat([p.lng, p.lat]).addTo(map));
  }
  stayCard();
  $('#stay').hidden = !plain;
  const list = only === 'areas'
    ? [...shownAreas().map(areaCard), ...items.filter(p => !hide.has(p.id)).map(placeCard)]
    : ordered(items).map(placeCard);
  $('#list').innerHTML = areaPage ? areaPageHTML(areaPage) : list.join('') || `<li class="empty">${query ? 'No match in this city.' : favOnly ? 'Nothing saved yet. Tap the star on any card to keep it here.' : 'Nothing in this category for this city.'}</li>`;
  sync();
  if (selected) select(selected);
  eatList();
}
function sync() {
  if (!map?.getSource('pins')) return;
  map.getSource('pins').setData(pinData());
  map.getSource('areas').setData(areaData());
  map.getSource('area-points').setData(areaPoints());
}
function eatList() {
  const dishes = city.eat || [];
  $('#eat').hidden = !dishes.length || !(only === null || only === 'food') || !!areaPage || essentials;
  $('#eatlist').innerHTML = dishes.map(d => {
    const k = city.id + '/' + d.local;
    return `<li><label><input type="checkbox" data-k="${esc(k)}" ${eaten.has(k) ? 'checked' : ''}> <span><b>${esc(d.name)}</b> <i>${esc(d.local)}</i>${d.day ? ` <small>${dayLabel(d.day)}</small>` : ''}</span></label></li>`;
  }).join('');
}
$('#eat').addEventListener('change', e => {
  const k = e.target.dataset.k;
  if (!k) return;
  e.target.checked ? eaten.add(k) : eaten.delete(k);
  save('eaten', [...eaten]);
});

const links = list => list.map(([n, u]) => `<a class="btn" href="${esc(u)}">${n}</a>`).join('');

/* Map apps search by address when a stay has no exact point. */
function addressLinks(p) {
  const q = encodeURIComponent(p.address || p.local);
  const ios = /iPhone|iPad|Macintosh/.test(navigator.userAgent);
  return city.maps.map(kind => {
    if (kind === 'amap') return ['Amap', `${ios ? 'iosamap' : 'androidamap'}://keywordNavi?sourceApplication=citymaps&keyword=${q}&style=2`];
    if (kind === 'apple') return ['Apple Maps', `${ios ? 'maps://' : 'https://maps.apple.com/'}?q=${q}`];
    if (kind === 'naver') return ['Naver Map', `nmap://search?query=${q}&appname=citymaps`];
    return ['Google Maps', `https://www.google.com/maps/search/?api=1&query=${q}`];
  });
}

function stayActions(p, phoneNumber) {
  const tel = String(phoneNumber || '').replace(/[^+\d]/g, '');
  return `<div class="actions"><button data-act="copy">Copy address</button>
    ${tel ? `<a class="btn" href="tel:${esc(tel)}">Call</a>` : ''}${links(pinnable(p) && !p.approx ? mapLinks(p) : addressLinks(p))}</div>`;
}
const pinTag = p => !pinnable(p) ? '<span class="check">no pin</span>' : p.approx ? '<span class="check">pin approximate</span>' : '';

function stayCard() {
  const list = cityStays();
  $('#stay').innerHTML = !stays.length ? '' : '<h3>Where I’m staying</h3>' + (list.map(s => `
    <div class="card${isTonight(s) ? ' tonight' : ''}" data-id="${s.id}">
      <div class="tags">${isTonight(s) ? '<span class="tonight">Tonight</span>' : ''}<span>${shortDate(s.checkin)} – ${shortDate(s.checkout)}</span>${pinTag(s)}</div>
      <h2>${esc(s.local)}</h2>${s.local === s.name ? '' : `<div class="roman">${esc(s.name)}</div>`}
      <div class="meta">${s.desk ? '<b>Room:</b> ' : ''}${esc(s.address)}</div>
      ${s.phone ? `<div class="meta">${esc(s.phone)}</div>` : ''}
      ${s.notes ? `<div class="meta warn">${esc(s.notes)}</div>` : ''}
      ${stayActions(s, s.phone)}
      ${s.desk ? `<div class="sub" data-id="${s.desk.id}"><div class="meta"><b>Check in here first:</b> ${esc(s.desk.name)}</div>
        <div class="meta">${esc(s.desk.address)}</div>${stayActions(s.desk)}</div>` : ''}
    </div>`).join('') || '<p class="meta">No stay saved for this city.</p>');
}

$('#panel').addEventListener('click', async e => {
  if (e.target.closest('[data-act=back]')) {
    areaPage = null; essentials = false; render(); fit(); $('#panel').scrollTop = 0; return;
  }
  const el = e.target.closest('[data-id]');
  if (!el || e.target.closest('a')) return;
  const id = el.dataset.id;
  const area = cityAreas().find(f => areaKey(f) === id);
  const p = [...stayPoints(), ...city.places].find(x => x.id === id) || (area && { local: area.properties.local });
  const act = e.target.closest('[data-act]')?.dataset.act;
  if (act === 'page') {
    openArea(area);
  } else if (act === 'star') {
    const k = city.id + '/' + id;
    favs.has(k) ? favs.delete(k) : favs.add(k);
    save('favs', [...favs]); chips(); render();
  } else if (act === 'copy') {
    const btn = e.target;
    const text = id.startsWith('stay-') ? p.address || '' : [p.local, p.address].filter(Boolean).join('\n');
    try { await navigator.clipboard.writeText(text); btn.textContent = 'Copied'; }
    catch { btn.textContent = 'Copy failed'; }
  } else select(id, 'list');
});

/* ---------- search ---------- */
const clearSearch = () => { query = ''; $('#q').value = ''; };
let typing;
$('#q').addEventListener('input', e => {
  clearTimeout(typing);
  typing = setTimeout(() => {
    query = fold(e.target.value.trim()); areaPage = null; essentials = false; selected = null; popup?.remove();
    if (query && phone.matches && size === 'peek') setSize('half');
    render(); fit(); $('#panel').scrollTop = 0;
  }, 250);
});
$('#q').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });

/* ---------- filter chips ---------- */
function chips() {
  const hide = outlined();
  const count = g => city.places.filter(p => groupOf(p.cat) === g && !(g === 'areas' && hide.has(p.id))).length + (g === 'areas' ? cityAreas().length : 0);
  const chip = (c, on, ic, text, n, color) =>
    `<button data-c="${c}" aria-pressed="${on}" style="--c:${color}">${ic ? `<span class="ic">${icon(ic)}</span>` : ''}${text}${n === '' ? '' : `<span class="n">${n}</span>`}</button>`;
  $('#chips').innerHTML = chip('all', !only && !favOnly && !topOnly, '', 'All', city.places.length, '#16181d')
    + chip('top', topOnly, 'star', 'Top picks', city.places.filter(p => p.top).length, '#c2410c')
    + Object.entries(GROUPS).map(([g, [text, icon, color]]) => chip(g, only === g, icon, text, count(g), color)).join('')
    + chip('saved', favOnly, 'star', 'Saved', [...favs].filter(k => k.startsWith(city.id + '/')).length, '#2f5bea');
}
$('#chips').addEventListener('click', e => {
  const c = e.target.closest('button')?.dataset.c;
  if (!c) return;
  areaPage = null; essentials = false;
  if (c === 'saved') favOnly = !favOnly;
  else if (c === 'top') topOnly = !topOnly;
  else if (c === 'all') { only = null; favOnly = false; topOnly = false; clearSearch(); }
  else only = only === c ? null : c;
  selected = null; popup?.remove();
  chips(); render(); fit();
  $('#panel').scrollTop = 0;
});
/* Fit the map to what is shown; the plain city view frames my own picks near the centre. */
function fit(animate = true) {
  $('#sheet').classList.toggle('reading', !!areaPage || essentials);
  if (areaPage) {
    const [w, s, e, n] = areaPage.properties.bbox;
    map.setPadding(pad());
    return map.fitBounds([[w, s], [e, n]], { padding: { top: 60, bottom: 20, left: 24, right: 56 }, maxZoom: 16, duration: animate ? 500 : 0 });
  }
  let pts = pinPlaces().map(p => [p.lng, p.lat]);
  if (only === 'areas' || !narrowed()) pts.push(...shownAreas().flatMap(f => [f.properties.bbox.slice(0, 2), f.properties.bbox.slice(2)]));
  if (!narrowed()) {
    const near = ([ln, la]) => Math.hypot(ln - city.center[0], la - city.center[1]) < 0.09;
    pts = [...pinPlaces().filter(p => !p.extra).map(p => [p.lng, p.lat]), ...pts.slice(pinPlaces().length)].filter(near);
    pts.push(...stayPoints().filter(pinnable).map(p => [p.lng, p.lat]));
  }
  map.setPadding(pad());
  if (!pts.length) return map.easeTo({ center: city.center, zoom: city.zoom });
  const b = new maplibregl.LngLatBounds();
  pts.forEach(p => b.extend(p));
  const cam = map.cameraForBounds(b, { padding: { top: 66, bottom: 24, left: 28, right: 60 }, maxZoom: 15 }); // clear of the metro switch and zoom buttons
  if (!cam) return;
  // the plain city view never zooms out so far that the neighbourhood names vanish
  if (!narrowed()) cam.zoom = Math.max(cam.zoom, 11.3);
  map.easeTo({ ...cam, duration: animate ? 500 : 0 });
}

/* ---------- map style ----------
   Muted base; areas and pins carry the colour. Station names and street names only close in. */
let tileName;
function setTileName(field = 'name') {
  tileName = ['coalesce', ['get', 'name:en'], ['get', field], ['get', 'name']];
}
const bilingual = (en, local) => ['case', ['all', ['!=', ['coalesce', ['get', en], ''], ''], ['!=', ['get', en], ['get', local]]],
  ['format', ['get', en], {}, '\n', {}, ['get', local], { 'font-scale': 0.75 }], ['format', ['get', local], {}]];
const darkQuery = matchMedia('(prefers-color-scheme: dark)');
const halo = () => darkQuery.matches ? '#14161a' : '#fff';
const label = (color, extra = {}) => ({ 'text-color': color, 'text-halo-color': halo(), 'text-halo-width': 1.6, ...extra });
/* The dark base map is flat: land, green, water, buildings and roads each get one tone. */
function darkColor(l) {
  if (/water|ocean|river|lake/.test(l.id)) return '#0f2030';
  if (l['source-layer'] === 'buildings') return '#262a30';
  if (/park|wood|green|forest|grass|scrub|zoo|beach|sand|glacier|landcover/.test(l.id)) return '#1a241e';
  if (/casing/.test(l.id)) return '#16181c';
  if (/roads|bridges|tunnels/.test(l.id) || l['source-layer'] === 'roads') return /highway|major/.test(l.id) ? '#575d68' : '#41464f';
  if (/boundar/.test(l.id)) return '#3a3e46';
  return '#1c1e22';
}

/* Pull every base-map colour toward a light grey of the same brightness. */
function mute(v) {
  if (Array.isArray(v)) return v.map(mute);
  if (typeof v !== 'string') return v;
  let c, alpha = 1, m;
  if ((m = v.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i))) {
    const h = m[1].length === 3 ? [...m[1]].map(x => x + x).join('') : m[1];
    c = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
  } else if ((m = v.match(/^rgba?\(([^)]+)\)$/))) {
    const n = m[1].split(',').map(Number);
    c = n.slice(0, 3); alpha = n[3] ?? 1;
  } else return v;
  const grey = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
  const out = c.map(x => Math.round((x * 0.45 + grey * 0.55) * 0.8 + 255 * 0.2));
  return `rgba(${out.join(',')},${alpha})`;
}
function detail(basemap) {
  const out = [];
  for (const l of basemap) {
    if (l.type === 'symbol') continue;
    let z = null;
    if (l['source-layer'] === 'buildings') z = 15;
    else if (l.id.startsWith('roads_')) {
      if (/minor_service|other/.test(l.id)) z = 15;
      else if (/minor/.test(l.id)) z = 14;
      else if (/link/.test(l.id)) z = 13;
      else if (/major/.test(l.id)) z = 12;
    }
    const paint = Object.fromEntries(Object.entries(l.paint || {}).map(([k, v]) => [k, /color/.test(k) ? (darkQuery.matches ? darkColor(l) : mute(v)) : v]));
    out.push({ ...l, paint, ...(z ? { minzoom: Math.max(z, l.minzoom || 0) } : {}) });
  }
  return out;
}
const POI = { /* icon: [tile kinds, colour] ; earlier groups win a crowded spot */
  sight: [['attraction', 'museum', 'gallery', 'monument', 'memorial', 'viewpoint', 'artwork', 'archaeological_site', 'place_of_worship', 'park', 'university', 'library', 'townhall', 'stadium'], '#5f8f66'],
  music: [['music_venue', 'nightclub', 'theatre', 'arts_centre', 'cinema'], '#6e7fb0'],
  bar: [['bar', 'pub', 'wine', 'winery'], '#8d6f9e'],
  cafe: [['cafe', 'bakery', 'ice_cream', 'pastry', 'confectionery', 'tea'], '#9a7b5f'],
  shop: [['books', 'music', 'musical_instrument', 'clothes', 'second_hand', 'charity', 'antiques', 'gift', 'art', 'craft', 'stationery', 'anime', 'toys', 'jewelry', 'shoes', 'department_store', 'mall', 'variety_store', 'marketplace'], '#5b8a94'],
  food: [['restaurant', 'fast_food', 'food', 'food_court'], '#b07d62']
};
const POI_GLYPH = { /* drawn on a 16 x 16 grid */
  sight: 'M8 3.5l1.3 2.9 3.2.3-2.4 2.1.7 3.1L8 10.3l-2.8 1.6.7-3.1-2.4-2.1 3.2-.3z',
  music: 'M6 11.2a1.6 1.4 0 1 1-1-1.3V4.5l6.5-1v6.7a1.6 1.4 0 1 1-1-1.3V5.8L6 6.5z',
  bar: 'M4 4.5h8L8.6 8.6v2.6h2v1H5.4v-1h2V8.6z',
  cafe: 'M4 6h6.5v3.5a2.5 2.5 0 0 1-2.5 2.5H6.5A2.5 2.5 0 0 1 4 9.500zM11 6.8h.6a1.6 1.600 0 0 1 0 3.200H11V9h.6a.6.600 0 0 0 0-1.200H11z',
  shop: 'M4.5 6.500h7l.6 6H3.9zM6 6.500V5.500a2 2 0 0 1 4 0v1H9V5.500a1 1 0 0 0-2 0v1z',
  food: 'M5 3.500h.8v3h.6v-3h.8v3h.6v-3h.8v3.200c0 1-.6 1.500-1.300 1.700v4.100H5.900V8.400C5.200 8.200 4.600 7.700 4.600 6.700V3.500zM10.200 3.500c1 .5 1.600 1.800 1.600 3.500v2h-1v3.500H9.600v-9z'
};
function poiIcon(kind) {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const g = c.getContext('2d');
  g.scale(2, 2);
  g.fillStyle = POI[kind][1]; g.beginPath(); g.arc(8, 8, 7.2, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.fill(new Path2D(POI_GLYPH[kind]));
  return g.getImageData(0, 0, 32, 32);
}
/* Places from the map data, faint and only at street level. */
function poiLayer(id) {
  const groups = Object.entries(POI);
  const kinds = groups.flatMap(([, [list]]) => list);
  const mine = city.places.map(p => p.local);
  return { id: 'poi', type: 'symbol', source: 'protomaps', 'source-layer': 'pois', minzoom: 16.5,
    filter: ['all', ['has', 'name'], ['in', ['get', 'kind'], ['literal', kinds]], ['!', ['in', ['get', 'name'], ['literal', mine]]]],
    layout: {
      'icon-image': ['match', ['get', 'kind'], ...groups.flatMap(([k, [list]]) => [list, 'poi-' + k]), 'poi-sight'], 'icon-size': 0.8, 'icon-padding': 12,
      'text-field': tileName, 'text-font': ['Noto Sans Regular'], 'text-size': 10.5, 'text-max-width': 8, 'text-optional': true,
      'text-variable-anchor': ['left', 'right', 'top'], 'text-radial-offset': 0.9
    },
    paint: label('#8a857e', { 'icon-opacity': 0.45 }) };
}

/* A solid round pin in the group's colour with its icon; top picks are bigger and carry a star. */
function pinImage(key) {
  const top = key.endsWith('-top'), [, name, color] = GROUPS[key.replace('-top', '')];
  const c = document.createElement('canvas');
  c.width = c.height = 72;
  const g = c.getContext('2d');
  g.fillStyle = color; g.beginPath(); g.arc(36, 36, 31, 0, 7); g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke();
  g.translate(16.8, 16.8); g.scale(1.6, 1.6);
  g.lineWidth = 2; g.lineCap = g.lineJoin = 'round';
  const p = new Path2D(ICONS[top ? 'star' : name]);
  if (top) { g.fillStyle = '#fff'; g.fill(p); }
  g.stroke(p);
  return g.getImageData(0, 0, 72, 72);
}

function mapStyle(id, basemap) {
  setTileName(city.tileName);
  const vis = { visibility: $('#metro').checked ? 'visible' : 'none' };
  const dark = darkQuery.matches;
  const kindColor = ['match', ['get', 'kind'], 'night', KINDS.night[1], KINDS.cool[1]];
  const kindText = dark ? ['match', ['get', 'kind'], 'night', '#e8a6f5', '#7fe0d4'] : kindColor;
  const kindIn = (key, list) => ['in', ['get', key], ['literal', list]];
  const roadName = (layerId, minzoom, filter, size) => ({ id: layerId, type: 'symbol', source: 'protomaps', 'source-layer': 'roads', minzoom,
    filter: ['all', ['has', 'name'], filter],
    layout: { 'symbol-placement': 'line', 'text-field': tileName, 'text-font': ['Noto Sans Regular'], 'text-size': size, 'symbol-spacing': 350, 'text-padding': 4 },
    paint: label(dark ? '#9298a1' : '#7d7d7d') });
  return {
    version: 8,
    glyphs: abs('./') + 'fonts/{fontstack}/{range}.pbf',
    sources: {
      protomaps: { type: 'vector', url: 'pmtiles://' + id }, metro: { type: 'geojson', data: metroFC || EMPTY },
      areas: { type: 'geojson', data: areaData() }, 'area-points': { type: 'geojson', data: areaPoints() },
      pins: { type: 'geojson', data: pinData(), cluster: true, clusterMaxZoom: 12, clusterRadius: 34 },
      sel: { type: 'geojson', data: EMPTY }
    },
    layers: [...detail(basemap),
      { id: 'area-fill', type: 'fill', source: 'areas', paint: { 'fill-color': kindColor, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 11, 0.3, 15, 0.14] } },
      { id: 'area-line', type: 'line', source: 'areas', layout: { 'line-join': 'round' }, paint: { 'line-color': kindColor, 'line-width': 2.5, 'line-blur': 1, 'line-opacity': 0.75 } },
      { id: 'area-sel', type: 'line', source: 'areas', filter: ['==', ['get', 'id'], ''], layout: { 'line-join': 'round' }, paint: { 'line-color': '#2f5bea', 'line-width': 3.5 } },
      { id: 'metro-line', type: 'line', source: 'metro', filter: ['==', ['geometry-type'], 'LineString'], layout: { ...vis, 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': ['get', 'color'], 'line-width': ['interpolate', ['linear'], ['zoom'], 9, 0.6, 12, 1.1, 16, 3.5],
          'line-opacity': ['interpolate', ['linear'], ['zoom'], 9, 0.25, 13, 0.4, 16, 0.65] } },
      poiLayer(id),
      { id: 'water-name', type: 'symbol', source: 'protomaps', 'source-layer': 'water', minzoom: 12, filter: ['all', ['==', ['geometry-type'], 'Point'], ['has', 'name']],
        layout: { 'text-field': tileName, 'text-font': ['Noto Sans Italic'], 'text-size': 11 }, paint: label(dark ? '#7ea6c4' : '#6d8fa3') },
      roadName('name-alley', 16, kindIn('kind', ['minor_road', 'path']), 11),
      roadName('name-street', 14.5, kindIn('kind_detail', ['secondary', 'tertiary']), 11),
      roadName('name-major', 13.5, kindIn('kind_detail', ['trunk', 'primary', 'motorway']), 11),
      { id: 'exit-box', type: 'circle', source: 'metro', filter: ['has', 'exit'], minzoom: 16.5, layout: vis,
        paint: { 'circle-color': '#ffe066', 'circle-radius': 8 } },
      { id: 'exit-number', type: 'symbol', source: 'metro', filter: ['has', 'exit'], minzoom: 16.5,
        layout: { ...vis, 'text-field': ['get', 'exit'], 'text-font': ['Noto Sans Medium'], 'text-size': 10 }, paint: { 'text-color': '#1a1a1a' } },
      { id: 'metro-station', type: 'circle', source: 'metro', filter: ['has', 'name'], minzoom: 14, layout: vis,
        paint: { 'circle-color': halo(), 'circle-stroke-color': ['get', 'color'], 'circle-stroke-width': 1.5, 'circle-radius': 4 } },
      /* later symbol layers are placed first, so station names give way to area names and pins */
      { id: 'metro-name', type: 'symbol', source: 'metro', filter: ['has', 'name'], minzoom: 15,
        layout: { ...vis, 'text-field': bilingual('en', 'name'), 'text-font': ['Noto Sans Regular'], 'text-size': 11, 'text-padding': 6,
          'text-variable-anchor': ['top', 'bottom', 'left', 'right'], 'text-radial-offset': 0.8 },
        paint: label(dark ? '#c3c8d0' : ['get', 'color']) },
      { id: 'area-name', type: 'symbol', source: 'area-points', minzoom: 9.5,
        layout: { 'text-field': ['get', 'name'], 'text-font': ['Noto Sans Medium'], 'text-size': ['interpolate', ['linear'], ['zoom'], 11, 12.5, 15, 16], 'text-letter-spacing': 0.02,
          'text-max-width': 8, 'text-variable-anchor': ['center', 'top', 'bottom', 'left', 'right'], 'text-radial-offset': 1.6 },
        paint: label(kindText, { 'text-halo-width': 2.4 }) },
      { id: 'sel-ring', type: 'circle', source: 'sel', paint: { 'circle-radius': 22, 'circle-color': 'rgba(47,91,234,.22)', 'circle-stroke-color': '#2f5bea', 'circle-stroke-width': 2.5 } },
      { id: 'cluster', type: 'circle', source: 'pins', filter: ['has', 'point_count'],
        paint: { 'circle-color': '#16181d', 'circle-stroke-color': '#fff', 'circle-stroke-width': 2, 'circle-radius': ['step', ['get', 'point_count'], 14, 8, 17, 20, 20] } },
      { id: 'cluster-count', type: 'symbol', source: 'pins', filter: ['has', 'point_count'],
        layout: { 'text-field': ['get', 'point_count_abbreviated'], 'text-font': ['Noto Sans Medium'], 'text-size': 12, 'text-allow-overlap': true },
        paint: { 'text-color': '#fff' } },
      { id: 'pin', type: 'symbol', source: 'pins', filter: ['!', ['has', 'point_count']],
        layout: { 'icon-image': ['concat', 'pin-', ['get', 'icon']], 'icon-size': ['match', ['get', 'pick'], 2, 1.12, 1, 1, 0.74],
          'icon-allow-overlap': true, 'symbol-sort-key': ['get', 'pick'] } },
      { id: 'pin-name', type: 'symbol', source: 'pins', filter: ['!', ['has', 'point_count']], minzoom: 14.5,
        layout: { 'text-field': ['get', 'name'], 'text-font': ['Noto Sans Medium'], 'text-size': 11.5, 'text-max-width': 9,
          'text-variable-anchor': ['top', 'bottom', 'left', 'right'], 'text-radial-offset': 1.4, 'symbol-sort-key': ['-', 2, ['get', 'pick']] },
        paint: label(dark ? '#f1f3f6' : '#16181d') }
    ]
  };
}
/* A 44px square around the tap: pins first, then clusters, then outlines. */
async function mapTap(e) {
  if (e.originalEvent.target.closest?.('.maplibregl-marker')) return;
  const { x, y } = e.point, box = [[x - 22, y - 22], [x + 22, y + 22]];
  const near = f => { const q = map.project(f.geometry.coordinates); return Math.hypot(q.x - x, q.y - y); };
  const hits = map.queryRenderedFeatures(box, { layers: ['pin', 'cluster'] }).sort((a, b) => near(a) - near(b));
  const hit = hits[0];
  if (hit?.properties.cluster) {
    const zoom = await map.getSource('pins').getClusterExpansionZoom(hit.properties.cluster_id);
    return map.easeTo({ center: hit.geometry.coordinates, zoom: zoom + 0.5 });
  }
  if (hit) return select(hit.properties.id, 'map');
  const area = map.queryRenderedFeatures(e.point, { layers: ['area-fill'] })[0];
  if (area) return select(areaKey(cityAreas().find(f => f.properties.id === area.properties.id)), 'map');
  popup?.remove();
}
$('#metro').onchange = e => {
  for (const id of ['metro-line', 'metro-station', 'metro-name', 'exit-box', 'exit-number'])
    if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', e.target.checked ? 'visible' : 'none');
};

async function offlineStatus() {
  const hit = await cached(tileUrl(city.id));
  $('#saveoff').hidden = !!hit;
  $('#saveoff').textContent = `Save ${city.name} for offline use (${city.mb} MB)`;
  $('#download').textContent = hit ? `Update ${city.name} download` : `Download ${city.name} (${city.mb} MB)`;
  const missing = [];
  for (const c of cities) if (!(await cached(tileUrl(c.id)))) missing.push(c);
  $('#downloadall').hidden = !missing.length;
  $('#downloadall').textContent = `Download all cities (${Math.round(missing.reduce((n, c) => n + c.mb, 0))} MB)`;
  $('#status').textContent = (hit ? `✓ ${city.name} is saved for offline use.` : `${city.name} is not saved for offline use yet.`)
    + ` ${cities.length - missing.length} of ${cities.length} cities saved.`;
}

/* Save one city's map and metro lines on this device. */
async function saveCity(c) {
    if (!('serviceWorker' in navigator)) throw new Error('this browser cannot work offline');
    await navigator.serviceWorker.ready;
    await navigator.storage?.persist?.();
    const res = await fetch(tileUrl(c.id), { cache: 'no-store' });
    if (!res.ok) throw new Error('map download failed (' + res.status + ')');
    const reader = res.body.getReader(), parts = [];
    for (let got = 0;;) {
      const { done, value } = await reader.read();
      if (done) break;
      parts.push(value); got += value.length;
      $('#status').textContent = `Downloading ${c.name}… ${(got / 1e6).toFixed(1)} of about ${c.mb} MB. Keep the app open.`;
    }
    const blob = new Blob(parts);
    // a cut-off download must not be saved as complete
    const h = await new pmtiles.PMTiles({ getKey: () => 'verify', getBytes: async (o, l) => ({ data: await blob.slice(o, o + l).arrayBuffer() }) }).getHeader();
    if (blob.size < h.tileDataOffset + h.tileDataLength) throw new Error('map download was incomplete');
    const m = await fetch(metroUrl(c.id), { cache: 'no-store' });
    if (!m.ok) throw new Error('metro download failed');
    const store = await caches.open(DATA);
    for (const k of await store.keys()) if (k.url.includes(`/data/${c.id}`)) await store.delete(k);
    await store.put(metroUrl(c.id), m);
    await store.put(tileUrl(c.id), new Response(blob));
    blobs[c.id] = await (await store.match(tileUrl(c.id))).blob();
}
async function download(list) {
  const buttons = [$('#download'), $('#downloadall'), $('#saveoff')];
  buttons.forEach(b => { b.disabled = true; });
  let done = 0, name = '';
  try {
    for (const c of list) { name = c.name; await saveCity(c); done++; }
    await offlineStatus();
  } catch (err) {
    $('#status').textContent = `${name} failed: ${err.message}. ${done} of ${list.length} saved. Try again on a good connection.`;
  }
  buttons.forEach(b => { b.disabled = false; });
}
$('#download').onclick = () => download([city]);
$('#saveoff').onclick = async () => {
  const b = $('#saveoff');
  b.textContent = `Saving ${city.name}… keep the app open`;
  await download([city]);
  if (!b.hidden) b.textContent = 'Download failed. Tap to try again';
};
$('#downloadall').onclick = async () => {
  const missing = [];
  for (const c of cities) if (!(await cached(tileUrl(c.id)))) missing.push(c);
  if (missing.length) await download(missing);
  else $('#status').textContent = 'All cities are already saved for offline use.';
};

const once = {};
const getJson = url => once[url] ||= fetch(url).then(r => r.json()).catch(err => { delete once[url]; throw err; });
let turn = 0; // a quick second tap on a city tab wins over the first
async function showCity(id) {
  const mine = ++turn;
  city = cities.find(c => c.id === id) || cities[0];
  save('city', city.id);
  selected = null; only = null; favOnly = false; topOnly = false; areaPage = null; essentials = false; clearSearch();
  if (size !== 'peek') setSize('peek');
  for (const b of $('#tabs').children) b.setAttribute('aria-pressed', b.dataset.id === city.id);
  const hit = await cached(tileUrl(city.id));
  if (hit) blobs[city.id] = await hit.blob();
  addSource(city.id);
  try { metroFC = await ((await cached(metroUrl(city.id))) || await fetch(metroUrl(city.id))).json(); }
  catch { metroFC = null; }
  const basemap = structuredClone(await getJson('vendor/basemap-layers.json'));
  areas = (await getJson('areas.json')).features;
  if (mine !== turn) return;
  popup?.remove(); popup = null;
  map?.remove();
  markers = new Map();
  const [w, s, e, n] = city.bounds;
  map = new maplibregl.Map({
    container: 'map', style: mapStyle(city.id, basemap), center: city.center, zoom: city.zoom,
    maxBounds: [[w - 0.3, s - 0.3], [e + 0.3, n + 0.3]], maxZoom: 18, attributionControl: false,
    localIdeographFontFamily: "'PingFang SC','Apple SD Gothic Neo',sans-serif", dragRotate: false
  });
  map.touchZoomRotate.disableRotation();
  map.on('styleimagemissing', e => {
    if (map.hasImage(e.id)) return;
    if (e.id.startsWith('pin-')) map.addImage(e.id, pinImage(e.id.slice(4)), { pixelRatio: 2 });
    else if (e.id.startsWith('poi-')) map.addImage(e.id, poiIcon(e.id.slice(4)), { pixelRatio: 2 });
  });
  map.on('click', mapTap);
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
  const locate = new maplibregl.GeolocateControl({ positionOptions: { enableHighAccuracy: true }, trackUserLocation: true });
  locate.on('geolocate', p => {
    const first = !me;
    me = [p.coords.longitude, p.coords.latitude];
    if (first && !areaPage && !essentials) render(); // nearest first from now on
  });
  map.addControl(locate, 'top-right');
  $('#panel').scrollTop = 0;
  chips(); layout(); render(); offlineStatus(); stayButtons();
  map.once('load', () => { sync(); fit(false); });
}

/* ---------- stays (kept only on this device) ---------- */
const stayButtons = () => { $('#clearstays').hidden = !stays.length; };
/* On this computer only, read the private file straight from disk. It is never saved, cached or published. */
async function localStays() {
  if (!['localhost', '127.0.0.1'].includes(location.hostname)) return;
  try {
    const r = await fetch('private/stays.json', { cache: 'no-store' });
    if (r.ok) stays = (await r.json()).stays;
  } catch { /* no private file here */ }
}
$('#import').onclick = () => $('#file').click();
$('#file').onchange = async e => {
  const f = e.target.files[0];
  if (!f) return;
  try {
    const list = JSON.parse(await f.text()).stays;
    if (!Array.isArray(list) || !list.every(s => s && s.city && s.name)) throw new Error('expected {"stays":[{"city":…,"name":…}]}');
    stays = list; save('stays', stays); render(); stayButtons();
    navigator.storage?.persist?.();
    $('#panel').scrollTop = 0;
    const unpinned = list.filter(s => !pinnable(s)).length;
    $('#status').textContent = `Saved ${list.length} stay(s) on this device.` + (unpinned ? ` ${unpinned} have no pin.` : '');
  } catch (err) { $('#status').textContent = 'Could not import: ' + err.message; }
  e.target.value = '';
};
$('#clearstays').onclick = () => { stays = []; localStorage.removeItem('stays'); render(); stayButtons(); };

/* ---------- start ---------- */
(async () => {
  if ('serviceWorker' in navigator) {
    const had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').then(r => r.update()).catch(() => {});
    if (had) navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
  }
  if (/iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone) $('#hint').hidden = false;
  cities = (await (await fetch('places.json')).json()).cities.filter(c => c.mb); // only cities that are built
  await localStays();
  $('#tabs').innerHTML = cities.map(c => `<button data-id="${c.id}">${esc(c.name)}</button>`).join('') + '<button id="info" aria-label="City essentials">Essentials</button>';
  $('#tabs').onclick = e => { const id = e.target.closest('button')?.dataset.id; if (id) showCity(id); else if (e.target.closest('#info')) showEssentials(); };
  // open the city I am in today, else the last one used
  const here = cities.filter(c => cityDays(c).includes(today(c))).map(c => c.id);
  const last = load('city', cities[0].id);
  await showCity(here.length && !here.includes(last) ? here[0] : last);
  darkQuery.addEventListener('change', () => showCity(city.id)); // follow the device
  // redraw when the window resizes or the phone turns
  let t;
  const redraw = () => { clearTimeout(t); t = setTimeout(layout, 120); };
  addEventListener('resize', redraw);
  addEventListener('orientationchange', () => setTimeout(layout, 350));
  new ResizeObserver(redraw).observe($('#top'));
})();
