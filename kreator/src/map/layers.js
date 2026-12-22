import L from 'leaflet';
const osm = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';

export function tileLayer(kind) {
  if (kind === 'orto') return L.tileLayer.wms('https://mapy.geoportal.gov.pl/wss/service/PZGIK/ORTO/WMS/StandardResolution', { layers: 'Raster', format: 'image/jpeg', version: '1.1.1', maxZoom: 21, attribution: 'Ortofotomapa: <a href="https://www.geoportal.gov.pl" target="_blank" rel="noopener">GUGiK</a>' });
  if (kind === 'topo') return L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', { maxNativeZoom: 17, maxZoom: 20, attribution: `${osm}, SRTM | &copy; <a href="https://opentopomap.org" target="_blank" rel="noopener">OpenTopoMap</a> (CC-BY-SA)` });
  return L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxNativeZoom: 19, maxZoom: 21, attribution: `${osm} (autorzy)` });
}

/** Wyszukiwanie miejsc. Regulamin Nominatim: tylko na wyraźne żądanie, bez podpowiadania w trakcie pisania. */
export async function searchPlace(q) {
  const u = new URL('https://nominatim.openstreetmap.org/search');
  u.search = new URLSearchParams({ q, format: 'jsonv2', limit: '6', 'accept-language': 'pl' });
  const r = await fetch(u);
  if (!r.ok) throw new Error(String(r.status));
  return (await r.json()).map((x) => ({ name: String(x.display_name), pos: [Number(x.lat), Number(x.lon)], box: x.boundingbox?.map(Number) }));
}
