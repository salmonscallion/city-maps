'use strict';
const CATS = {
  food:['Food','#d9480f'], bars:['Bars','#7048e8'], nightlife:['Nightlife','#c2255c'], music:['Live music','#1971c2'],
  vintage:['Vintage','#0c8599'], shop:['Shops','#1098ad'], markets:['Markets','#e8a100'], museum:['Museums','#2b8a3e'],
  culture:['Culture','#66a80f'], sights:['Sights','#5c4033'], neighborhood:['Neighborhoods','#868e96'],
  daytrip:['Day trips','#a61e4d'], hotspring:['Hot spring','#0b7285']
};
const $ = s => document.querySelector(s);
const abs = p => new URL(p, location.href).href;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const DATA = 'city-data-v1';

let cities, city, map, markers = new Map(), selected = null, metroFC = null;
let favs = new Set(load('favs', [])), stays = load('stays', []), off = new Set(), favOnly = false, day = '';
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
    if (f.geometry.type !== 'Point') continue;
    const [ln, la] = f.geometry.coordinates;
    const d = Math.hypot((ln - p.lng) * Math.cos(p.lat * Math.PI / 180), la - p.lat) * 111320;
    if (d < bd) { bd = d; best = f.properties; }
  }
  if (!best) return '';
  return `${best.name}${best.en ? ' ' + best.en : ''} · ${bd < 1000 ? Math.round(bd / 10) * 10 + ' m' : (bd / 1000).toFixed(1) + ' km'} straight line`;
}

/* ---------- list and pins ---------- */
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
const visible = () => city.places.filter(p => !off.has(p.cat) && (!day || p.day === day) && (!favOnly || favs.has(city.id + '/' + p.id)));
const cityDays = c => [...new Set([...c.places, ...(c.eat || [])].map(p => p.day).filter(Boolean))].sort();
const today = c => new Intl.DateTimeFormat('en-CA', { timeZone: c.tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const dayLabel = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric', timeZone: 'UTC' });
const pinnable = p => Number.isFinite(p.lat) && Number.isFinite(p.lng);

const phone = matchMedia('(max-width:799px) and (orientation:portrait), (max-width:559px)');
const sheet = $('#sheet');
let size = 'peek';
const sheetPx = s => s === 'peek' ? Math.min(190, innerHeight * 0.3) : s === 'half' ? innerHeight * 0.52 : innerHeight - $('#top').offsetHeight - 8;
const pad = () => phone.matches ? { top: $('#top').offsetHeight, bottom: Math.min(sheetPx(size), innerHeight * 0.52), left: 0, right: 0 } : { top: 0, bottom: 0, left: 0, right: 0 };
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
const card = id => document.querySelector(`[data-id="${CSS.escape(id)}"]`);
function select(id, from) {
  selected = id;
  for (const [k, m] of markers) m.getElement().classList.toggle('sel', k === id);
  for (const el of document.querySelectorAll('#panel [data-id]')) el.classList.toggle('sel', el.dataset.id === id);
  if (from === 'pin') {
    if (phone.matches && size === 'peek') setSize('half');
    setTimeout(() => card(id)?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 220);
    map.easeTo({ center: markers.get(id).getLngLat(), padding: pad() });
  }
  if (from === 'list') {
    const m = markers.get(id);
    if (!m) return;
    if (phone.matches && size === 'full') setSize('half');
    map.easeTo({ center: m.getLngLat(), zoom: Math.max(map.getZoom(), 14), padding: pad() });
  }
}

let drag = null;
$('#grip').addEventListener('pointerdown', e => {
  drag = { y: e.clientY, h: sheet.offsetHeight, moved: false };
  e.target.closest('#grip').setPointerCapture(e.pointerId);
});
$('#grip').addEventListener('pointermove', e => {
  if (!drag) return;
  const h = drag.h + drag.y - e.clientY;
  if (Math.abs(e.clientY - drag.y) > 6) drag.moved = true;
  if (!drag.moved) return;
  sheet.classList.add('dragging');
  sheet.style.setProperty('--sheet', Math.max(sheetPx('peek'), Math.min(h, sheetPx('full'))) + 'px');
});
const endDrag = () => {
  if (!drag) return;
  const sizes = ['peek', 'half', 'full'], h = sheet.offsetHeight;
  sheet.classList.remove('dragging');
  if (drag.moved) setSize(sizes.reduce((a, b) => Math.abs(sheetPx(b) - h) < Math.abs(sheetPx(a) - h) ? b : a));
  else setSize(sizes[(sizes.indexOf(size) + 1) % 3]);
  drag = null;
  map?.setPadding(pad());
};
$('#grip').addEventListener('pointerup', endDrag);
$('#grip').addEventListener('pointercancel', endDrag);
$('#grip').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSize(size === 'peek' ? 'half' : size === 'half' ? 'full' : 'peek'); } });

function render() {
  const items = visible();
  markers.forEach(m => m.remove());
  markers = new Map();
  const pin = (p, cls, text) => {
    const el = document.createElement('div');
    el.className = 'pin ' + cls;
    el.textContent = text;
    el.title = p.name;
    el.addEventListener('click', e => { e.stopPropagation(); select(p.id, 'pin'); });
    markers.set(p.id, new maplibregl.Marker({ element: el }).setLngLat([p.lng, p.lat]).addTo(map));
    return el;
  };
  for (const p of items) {
    if (!pinnable(p)) continue;
    pin(p, (p.area ? 'area' : '') + (p.maybe ? ' maybe' : ''), p.maybe ? '?' : '').style.setProperty('--c', CATS[p.cat]?.[1] || '#555');
  }
  for (const p of stayPoints()) if (pinnable(p)) pin(p, 'house' + (p.approx ? ' approx' : ''), p.id.endsWith('desk') ? '🔑' : '🏠');
  stayCard();
  $('#list').innerHTML = items.map(p => {
    const pinned = pinnable(p);
    const faved = favs.has(city.id + '/' + p.id), metro = pinned ? nearest(p) : '';
    return `<li class="card" data-id="${esc(p.id)}" style="--c:${CATS[p.cat]?.[1] || '#555'}">
      <div class="head"><div><h2>${esc(p.local)}</h2><div class="roman">${esc(p.roman)}</div><strong>${esc(p.name)}</strong></div>
      <button class="star" data-act="star" aria-label="Favorite" aria-pressed="${faved}">${faved ? '★' : '☆'}</button></div>
      <div class="tags">${p.day ? `<span>${dayLabel(p.day)}</span>` : ''}${p.maybe ? '<span class="maybe">maybe</span>' : ''}${p.area ? '<span>area</span>' : ''}
      ${p.status === 'closed' ? '<span class="closed">closed on your day</span>' : ''}${!pinned ? '<span class="check">no pin, check first</span>' : p.status === 'check' ? '<span class="check">check first</span>' : ''}</div>
      <p class="li-p">${esc(p.why)}</p>
      <div class="meta">${esc(p.address)}</div>
      ${p.statusNote ? `<div class="meta warn">${esc(p.statusNote)}</div>` : ''}
      ${metro ? `<div class="meta">Ⓜ ${esc(metro)}</div>` : ''}
      ${p.hours ? `<div class="meta">Hours: ${esc(p.hours)}</div>` : ''}
      <div class="actions"><button data-act="driver">Show to driver</button><button data-act="copy">Copy</button>
      ${pinned ? links(mapLinks(p)) : ''}
      ${/^https?:/.test(p.source || '') ? `<a class="btn" href="${esc(p.source)}" target="_blank" rel="noopener noreferrer">Source</a>` : ''}</div></li>`;
  }).join('') || '<li class="card" style="--c:#999">Nothing matches these filters.</li>';
  if (selected && markers.has(selected)) select(selected);
  eatList();
}

function eatList() {
  const dishes = (city.eat || []).filter(d => !day || d.day === day);
  $('#eat').hidden = !dishes.length;
  $('#eatlist').innerHTML = dishes.map(d => {
    const k = city.id + '/' + d.local;
    return `<li><label><input type="checkbox" data-k="${esc(k)}" ${eaten.has(k) ? 'checked' : ''}> <b>${esc(d.local)}</b> <i>${esc(d.roman)}</i> · ${esc(d.name)} <small>${d.day ? dayLabel(d.day) : ''}</small></label></li>`;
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
  return `<div class="actions"><button data-act="driver">Show to driver</button><button data-act="copy">Copy address</button>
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
  const el = e.target.closest('[data-id]');
  if (!el || e.target.closest('a')) return;
  const id = el.dataset.id;
  const p = [...stayPoints(), ...city.places].find(x => x.id === id);
  const act = e.target.closest('[data-act]')?.dataset.act;
  if (act === 'star') {
    const k = city.id + '/' + p.id;
    favs.has(k) ? favs.delete(k) : favs.add(k);
    save('favs', [...favs]); render();
  } else if (act === 'driver') {
    $('#dphrase').textContent = city.driverPhrase;
    $('#dname').textContent = p.local;
    $('#daddr').textContent = p.address || '';
    $('#dmetro').textContent = pinnable(p) && !p.approx ? nearest(p) : '';
    $('#driver').hidden = false;
  } else if (act === 'copy') {
    const btn = e.target;
    const text = id.startsWith('stay-') ? p.address || '' : `${p.local}\n${p.address || ''}`;
    try { await navigator.clipboard.writeText(text); btn.textContent = 'Copied'; }
    catch { btn.textContent = 'Copy failed'; }
  } else select(id, 'list');
});
$('#driverclose').onclick = () => { $('#driver').hidden = true; };

function chips() {
  const present = [...new Set(city.places.map(p => p.cat))];
  $('#day').innerHTML = '<option value="">All days</option>' + cityDays(city).map(d =>
    `<option value="${d}"${d === day ? ' selected' : ''}>${dayLabel(d)}${d === today(city) ? ' (today)' : ''}</option>`).join('');
  $('#chips').innerHTML = `<button data-c="fav" aria-pressed="${favOnly}">★ Favorites only</button>` +
    present.map(c => `<button data-c="${c}" aria-pressed="${!off.has(c)}"><span class="dot" style="background:${CATS[c]?.[1]}"></span>${CATS[c]?.[0] || c}</button>`).join('');
}
$('#chips').addEventListener('click', e => {
  const c = e.target.closest('button')?.dataset.c;
  if (!c) return;
  if (c === 'fav') favOnly = !favOnly; else off.has(c) ? off.delete(c) : off.add(c);
  chips(); render();
});
function fit(animate = true) {
  let pts = city.places.filter(p => pinnable(p) && (!day || p.day === day));
  if (!pts.length) return map.easeTo({ center: city.center, zoom: city.zoom, padding: pad() });
  if (!day) pts = [...pts, ...stayPoints().filter(pinnable)];
  const b = new maplibregl.LngLatBounds();
  pts.forEach(p => b.extend([p.lng, p.lat]));
  map.setPadding(pad());
  map.fitBounds(b, { padding: { top: 70, bottom: 30, left: 30, right: 60 }, maxZoom: 14.5, duration: animate ? 500 : 0 });
}
$('#day').onchange = e => { day = e.target.value; render(); fit(); };

/* ---------- city ---------- */
function mapStyle(id, basemap) {
  const empty = { type: 'FeatureCollection', features: [] };
  const vis = { visibility: $('#metro').checked ? 'visible' : 'none' };
  const station = ['==', ['geometry-type'], 'Point'];
  return {
    version: 8,
    glyphs: abs('./') + 'fonts/{fontstack}/{range}.pbf',
    sources: { protomaps: { type: 'vector', url: 'pmtiles://' + id }, metro: { type: 'geojson', data: metroFC || empty } },
    layers: [...basemap,
      { id: 'metro-line', type: 'line', source: 'metro', filter: ['==', ['geometry-type'], 'LineString'],
        layout: { ...vis, 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': ['get', 'color'], 'line-width': ['interpolate', ['linear'], ['zoom'], 9, 1.5, 15, 5] } },
      { id: 'metro-station', type: 'circle', source: 'metro', filter: station, minzoom: 10.5, layout: vis,
        paint: { 'circle-color': '#fff', 'circle-stroke-color': ['get', 'color'], 'circle-stroke-width': 2,
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 11, 2.5, 15, 6] } },
      { id: 'metro-name', type: 'symbol', source: 'metro', filter: station, minzoom: 12,
        layout: { ...vis, 'text-field': ['format', ['get', 'name'], {}, '\n', {}, ['get', 'en'], { 'font-scale': 0.85 }],
          'text-font': ['Noto Sans Medium'], 'text-size': 12, 'text-anchor': 'top', 'text-offset': [0, 0.6] },
        paint: { 'text-color': ['get', 'color'], 'text-halo-color': '#fff', 'text-halo-width': 2 } }
    ]
  };
}
$('#metro').onchange = e => {
  for (const id of ['metro-line', 'metro-station', 'metro-name'])
    if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', e.target.checked ? 'visible' : 'none');
};

async function offlineStatus() {
  const hit = await cached(tileUrl(city.id));
  $('#download').textContent = hit ? `Update ${city.name} download` : `Download ${city.name} (${city.mb} MB)`;
  $('#status').textContent = hit ? `✓ ${city.name} is saved for offline use.` : `${city.name} is not saved for offline use yet.`;
}

$('#download').onclick = async () => {
  const btn = $('#download'), c = city;
  btn.disabled = true;
  try {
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
      $('#status').textContent = `Downloading map… ${(got / 1e6).toFixed(1)} of about ${c.mb} MB. Keep the app open.`;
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
    await offlineStatus();
  } catch (err) {
    $('#status').textContent = `Download failed: ${err.message}. Try again on a good connection.`;
  }
  btn.disabled = false;
};

async function showCity(id) {
  city = cities.find(c => c.id === id) || cities[0];
  save('city', city.id);
  selected = null; off = new Set();
  day = cityDays(city).includes(today(city)) ? today(city) : '';
  for (const b of $('#tabs').children) b.setAttribute('aria-pressed', b.dataset.id === city.id);
  const hit = await cached(tileUrl(city.id));
  if (hit) blobs[city.id] = await hit.blob();
  addSource(city.id);
  try { metroFC = await ((await cached(metroUrl(city.id))) || await fetch(metroUrl(city.id))).json(); }
  catch { metroFC = null; }
  const basemap = await (await fetch('vendor/basemap-layers.json')).json();
  map?.remove();
  markers = new Map();
  const [w, s, e, n] = city.bounds;
  map = new maplibregl.Map({
    container: 'map', style: mapStyle(city.id, basemap), center: city.center, zoom: city.zoom,
    maxBounds: [[w - 0.15, s - 0.15], [e + 0.15, n + 0.15]], maxZoom: 18, attributionControl: false,
    localIdeographFontFamily: "'PingFang SC','Apple SD Gothic Neo',sans-serif", dragRotate: false
  });
  map.touchZoomRotate.disableRotation();
  map.setPadding(pad());
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
  map.addControl(new maplibregl.GeolocateControl({ positionOptions: { enableHighAccuracy: true }, trackUserLocation: true }), 'top-right');
  $('#panel').scrollTop = 0;
  chips(); render(); layout(); offlineStatus(); stayButtons();
  fit(false);
}

/* ---------- stays (kept only on this device) ---------- */
const stayButtons = () => { $('#clearstays').hidden = !stays.length; };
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
  cities = (await (await fetch('places.json')).json()).cities;
  $('#tabs').innerHTML = cities.map(c => `<button data-id="${c.id}">${esc(c.name)} ${esc(c.local)}</button>`).join('');
  $('#tabs').onclick = e => { const id = e.target.closest('button')?.dataset.id; if (id) showCity(id); };
  // open the city I am in today, else the last one used
  const here = cities.filter(c => cityDays(c).includes(today(c))).map(c => c.id);
  const last = load('city', cities[0].id);
  await showCity(here.length && !here.includes(last) ? here[0] : last);
  // redraw when the window resizes or the phone turns
  let t;
  const redraw = () => { clearTimeout(t); t = setTimeout(layout, 120); };
  addEventListener('resize', redraw);
  addEventListener('orientationchange', () => setTimeout(layout, 350));
  new ResizeObserver(redraw).observe($('#top'));
})();
