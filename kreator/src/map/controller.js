// Cała współpraca z Leafletem. Nie zna Preacta: dostaje projekt do narysowania, a zmiany zgłasza przez `on`.
import L from 'leaflet';
import { tileLayer } from './layers.js';
import { faceSvg } from '../ui/face.js';
import { iconPath } from '../ui/icons.jsx';
import { beings } from '../model/edit.js';
import { center } from '../model/geo.js';
import { label } from '../model/schema.js';

const HOT = '#ff6b3d', DEEP = '#2b2458', FOE = '#d92f5c';
const pair = (ll) => [+ll.lat.toFixed(6), +ll.lng.toFixed(6)];
const text = (s, cls) => { const e = document.createElement('div'); e.className = cls; e.textContent = s; return e; };
const viewKey = (id) => `kreator:view:${id}`;

export class MapController {
  constructor(el, on) { this.el = el; this.on = on; this.tool = 'move'; this.draft = []; this.objects = new Map(); }

  destroy() { this.map?.remove(); this.map = null; }

  /** Tworzy mapę od nowa, bo plan i teren używają innych układów współrzędnych. */
  setMap(m, image, objects, { play = false } = {}) {
    this.play = play;
    this.destroy(); this.me = null;
    this.meta = m; this.draft = []; this.failed = 0;
    const plan = m.kind === 'plan';
    // Obsługa klawiszy zabiera mapie fokus przy dotknięciu, a wtedy ekran telefonu przewija się i pinezka ucieka spod palca.
    this.map = L.map(this.el, { crs: plan ? L.CRS.Simple : L.CRS.EPSG3857, minZoom: plan ? -4 : 3, maxZoom: plan ? 4 : 21, zoomSnap: plan ? 0.25 : 1, zoomControl: false, attributionControl: !plan, doubleClickZoom: false, keyboard: !play });
    this.map.attributionControl?.setPrefix('');
    if (plan) {
      this.bounds = L.latLngBounds([0, 0], [m.height, m.width]);
      // Kartka ma własną warstwę pod rysunkiem, inaczej by go zasłoniła.
      this.map.createPane('paper').style.zIndex = 150;
      L.rectangle(this.bounds, { pane: 'paper', stroke: false, fillColor: '#fff', fillOpacity: 1, interactive: false }).addTo(this.map);
      if (image) L.imageOverlay(image, this.bounds, { className: 'plan' }).addTo(this.map);
    } else {
      this.bounds = null;
      tileLayer(m.layer).on('tileerror', () => { if (++this.failed === 3) this.on.tiles(false); }).on('tileload', () => { if (this.failed) { this.failed = 0; } this.on.tiles(true); }).addTo(this.map);
    }
    this.shapes = L.layerGroup().addTo(this.map);
    this.handles = L.layerGroup().addTo(this.map);
    this.sketch = L.layerGroup().addTo(this.map);
    this.startView(objects);
    this.map.on('click', (e) => this.click(e.latlng)).on('dblclick', () => this.finish());
    if (!play) this.map.on('moveend', () => { const c = this.map.getCenter(); try { localStorage.setItem(viewKey(m.id), JSON.stringify([c.lat, c.lng, this.map.getZoom()])); } catch { /* bez pamięci */ } });
  }
  startView(objects) {
    if (this.play) return this.fit(objects);
    let v; try { v = JSON.parse(localStorage.getItem(viewKey(this.meta.id))); } catch { /* bez pamięci */ }
    if (Array.isArray(v) && v.every(Number.isFinite)) this.map.setView([v[0], v[1]], v[2]);
    else this.fit(objects);
  }
  fit(objects) {
    const pts = objects.flatMap((o) => (o.pos ? [o.pos] : o.points));
    if (this.bounds) this.map.fitBounds(this.bounds, { padding: [10, 10] });
    else if (pts.length) this.map.fitBounds(pts, { padding: [70, 70], maxZoom: 18 });
    else this.map.setView([this.meta.view.lat, this.meta.view.lng], this.meta.view.zoom);
  }
  goto({ pos, box }) { if (box?.length === 4) this.map.fitBounds([[box[0], box[2]], [box[1], box[3]]], { maxZoom: 18 }); else this.map.setView(pos, 18); }
  reveal(o) {
    if (!o) return;
    const b = L.latLngBounds(o.pos ? [o.pos] : o.points);
    if (!this.map.getBounds().pad(-0.12).contains(b)) { if (o.pos) this.map.panTo(o.pos); else this.map.fitBounds(b, { padding: [60, 60], maxZoom: this.map.getZoom() }); }
  }
  locate() { this.map.locate({ setView: true, maxZoom: 18, enableHighAccuracy: true }).once('locationerror', () => this.on.noLocation()); }
  zoom(n) { this.map.setZoom(this.map.getZoom() + n); }
  size() { this.map?.invalidateSize({ pan: false }); }

  /** Położenie telefonu w czasie gry. */
  showMe(pos, accuracy) {
    this.me?.remove(); this.me = null;
    if (!pos || !this.map) return;
    this.me = L.layerGroup([L.circle(pos, { radius: accuracy || 5, color: '#1f6fb2', weight: 1, fillOpacity: 0.12, interactive: false }), L.circleMarker(pos, { radius: 9, color: '#fff', weight: 3, fillColor: '#1f6fb2', fillOpacity: 1, interactive: false })]).addTo(this.map);
  }

  setTool(t) { this.tool = t; this.setDraft([]); this.el.classList.toggle('drawing', t !== 'move'); }
  setDraft(d) { this.draft = d; this.drawDraft(); this.on.draft(d.length); }
  click(ll) {
    const pos = pair(ll);
    if (this.tool === 'move') this.on.select(null);
    else if (this.tool === 'place') this.on.create('places', { pos });
    else this.setDraft([...this.draft, pos]);
  }
  finish() {
    if (this.tool !== 'area' && this.tool !== 'route') return;
    const pts = this.draft.filter((p, i, a) => !i || p[0] !== a[i - 1][0] || p[1] !== a[i - 1][1]);
    if (pts.length < (this.tool === 'area' ? 3 : 2)) return;
    this.on.create(this.tool === 'area' ? 'areas' : 'routes', { points: pts });
  }
  drawDraft() {
    this.sketch?.clearLayers();
    if (!this.draft.length) return;
    L.polyline(this.draft, { color: HOT, weight: 5, interactive: false }).addTo(this.sketch);
    this.draft.forEach((p, i) => {
      const c = L.circleMarker(p, { radius: i ? 6 : 9, color: HOT, weight: 4, fillColor: '#fff', fillOpacity: 1, bubblingMouseEvents: false }).addTo(this.sketch);
      if (!i && this.tool === 'area') c.on('click', () => this.finish());
    });
  }

  render(p, sel, land) {
    if (!this.map) return;
    this.shapes.clearLayers(); this.handles.clearLayers(); this.objects.clear();
    this.el.classList.toggle('land', land);
    const mine = (o) => o.map === this.meta.id;
    const pick = (layer, o) => layer.on('click', (e) => { L.DomEvent.stop(e); if (this.tool === 'move') this.on.select(o.id); else this.click(e.latlng); });
    const named = (o) => (land || !o.real?.trim() ? label(o) : o.real);
    for (const a of p.areas.filter(mine)) {
      if (land && a.nogo) continue;
      const on = a.id === sel;
      const g = L.polygon(a.points, { color: on ? HOT : a.nogo ? '#c2261b' : a.color, weight: on ? 6 : 4, dashArray: a.nogo ? '4 10' : null, fillColor: a.nogo ? '#c2261b' : a.color, fillOpacity: a.nogo ? 0.22 : land && this.meta.kind !== 'plan' ? 0.5 : 0.2, bubblingMouseEvents: false });
      pick(g, a).addTo(this.shapes);
      const c = center(a.points);
      L.marker([Math.max(...a.points.map((x) => x[0])), c[1]], { interactive: false, icon: L.divIcon({ className: 'maplabel', iconSize: [0, 0], html: text((a.nogo ? 'Nie wchodzimy: ' : '') + named(a), 'arealabel') }) }).addTo(this.shapes);
    }
    for (const r of p.routes.filter(mine)) {
      const on = r.id === sel;
      L.polyline(r.points, { color: '#fff', weight: 9, opacity: 0.75, interactive: false }).addTo(this.shapes);
      pick(L.polyline(r.points, { color: on ? HOT : r.color, weight: 5, dashArray: '1 11', lineCap: 'round', interactive: false }), r).addTo(this.shapes);
      pick(L.polyline(r.points, { weight: 22, opacity: 0, bubblingMouseEvents: false }), r).addTo(this.shapes);
    }
    const who = new Map(beings(p).map((b) => [b.id, b])), foes = new Set(p.enemies.map((e) => e.id));
    for (const o of p.places.filter(mine)) {
      if (land && o.hidden) continue;
      const on = o.id === sel, first = who.get(o.who[0]);
      const color = on ? HOT : o.color || (o.who.some((x) => foes.has(x)) ? FOE : DEEP);
      const pin = document.createElement('div');
      pin.className = `pin${on ? ' on' : ''}${o.hidden ? ' secret' : ''}`;
      pin.innerHTML = `<svg width="56" height="68" viewBox="-36 -96 72 100"><path d="M0 0Q-34-34-34-58A34 34 0 1 1 34-58Q34-34 0 0" fill="${color}" stroke="#fff" stroke-width="3"/><circle cy="-58" r="26" fill="#fff"/></svg><div class="pinface">${first ? faceSvg(first.look, 34) : `<svg width="24" height="24" viewBox="0 0 24 24"><path d="${iconPath(o.items.length ? 'bag' : 'star')}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linejoin="round"/></svg>`}</div>`;
      if (first?.image && p.assets[first.image]) { const i = new Image(); i.src = p.assets[first.image].data; i.alt = ''; pin.querySelector('.pinface').replaceChildren(i); }
      if (o.who.length > 1) pin.append(text(String(o.who.length), 'pincount'));
      for (const id of o.guests || []) { const g = document.createElement('div'), c = who.get(id); g.className = 'pinguest'; if (c?.image && p.assets[c.image]) { const i = new Image(); i.src = p.assets[c.image].data; i.alt = ''; g.append(i); } else if (c) g.innerHTML = faceSvg(c.look, 38); pin.append(g); }
      pin.append(text(named(o), 'pinname'));
      const mk = L.marker(o.pos, { draggable: this.tool === 'move' && !this.play, keyboard: true, title: label(o), alt: label(o), icon: L.divIcon({ className: 'pinbox', iconSize: [56, 68], iconAnchor: [28, 65], html: pin }), zIndexOffset: on ? 1000 : 0 });
      pick(mk, o).on('dragend', () => this.on.move('places', o.id, pair(mk.getLatLng()))).addTo(this.shapes);
      if (on && o.trigger === 'gps' && this.meta.kind === 'geo') L.circle(o.pos, { radius: o.radius, color: HOT, weight: 2, fillOpacity: 0.12, interactive: false }).addTo(this.shapes);
    }
    const o = p.areas.find((x) => x.id === sel && mine(x)) || p.routes.find((x) => x.id === sel && mine(x));
    if (o && this.tool === 'move' && !this.play) this.drawHandles(o, p.areas.includes(o) ? 'areas' : 'routes');
  }
  /** Uchwyty: narożniki, środki boków (dodają punkt) i przesuwanie całości. */
  drawHandles(o, coll) {
    const min = coll === 'areas' ? 3 : 2, pts = o.points;
    const dot = (pos, cls, title) => L.marker(pos, { draggable: true, title, icon: L.divIcon({ className: `handle ${cls}`, iconSize: [22, 22] }), zIndexOffset: 2000 }).addTo(this.handles);
    const done = (points) => this.on.move(coll, o.id, points);
    pts.forEach((p, i) => {
      const h = dot(p, '', 'Przeciągnij. Podwójne kliknięcie usuwa punkt.');
      h.on('dragend', () => done(pts.map((x, j) => (j === i ? pair(h.getLatLng()) : x))));
      const drop = (e) => { L.DomEvent.stop(e); if (pts.length > min) done(pts.filter((_, j) => j !== i)); };
      h.on('dblclick', drop).on('contextmenu', drop).on('click', L.DomEvent.stop);
    });
    pts.forEach((p, i) => {
      if (coll === 'routes' && i === pts.length - 1) return;
      const q = pts[(i + 1) % pts.length], h = dot([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], 'mid', 'Przeciągnij, aby dodać punkt');
      h.on('dragend', () => done([...pts.slice(0, i + 1), pair(h.getLatLng()), ...pts.slice(i + 1)])).on('click', L.DomEvent.stop);
    });
    if (coll === 'areas') {
      const c = center(pts), h = dot(c, 'whole', 'Przesuń cały obszar');
      h.on('dragend', () => { const n = h.getLatLng(); done(pts.map((x) => [+(x[0] + n.lat - c[0]).toFixed(6), +(x[1] + n.lng - c[1]).toFixed(6)])); }).on('click', L.DomEvent.stop);
    }
  }
}
