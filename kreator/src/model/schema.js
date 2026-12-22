// Opis danych projektu. Każda fabryka zwraca kompletny obiekt z wartościami domyślnymi,
// a normalize.js używa ich do uzupełniania starszych lub uszkodzonych plików.
export const FORMAT = 'dolina-kreator';
export const VERSION = 1;

export const uid = () => crypto.randomUUID().replaceAll('-', '').slice(0, 12);

/** Listy w projekcie i ich nazwy w interfejsie. */
export const COLL = {
  places: { one: 'Miejsce', many: 'Miejsca', add: 'Nowe miejsce', icon: 'pin', onMap: true },
  areas: { one: 'Obszar', many: 'Obszary', add: 'Nowy obszar', icon: 'area', onMap: true },
  routes: { one: 'Trasa', many: 'Trasy', add: 'Nowa trasa', icon: 'route', onMap: true },
  chars: { one: 'Postać', many: 'Postacie', add: 'Nowa postać', icon: 'paw' },
  enemies: { one: 'Przeciwnik', many: 'Przeciwnicy', add: 'Nowy przeciwnik', icon: 'foe' },
  items: { one: 'Przedmiot', many: 'Przedmioty', add: 'Nowy przedmiot', icon: 'bag' },
  maps: { one: 'Mapa', many: 'Mapy', add: 'Nowa mapa', icon: 'map' },
};
export const MAP_COLLS = ['places', 'areas', 'routes'];

export const COLORS = ['#8f7bea', '#ff9f5a', '#62c98b', '#5cb8e6', '#f078a4', '#ffc93c', '#e4572e', '#a7a3b8'];

export const TRIGGERS = {
  gps: 'Podejście (GPS)',
  qr: 'Kod QR',
  nfc: 'Naklejka NFC',
  manual: 'Zalicza prowadzący',
};
export const LAYERS = {
  osm: 'Mapa OpenStreetMap',
  orto: 'Zdjęcie lotnicze (Polska)',
  topo: 'Mapa terenowa',
};
export const CHAR_ROLES = { npc: 'Mieszkaniec', guide: 'Przewodnik', companion: 'Towarzysz drużyny' };
export const ITEM_KINDS = {
  tool: 'Narzędzie', gift: 'Dar', spell: 'Zaklęcie', weapon: 'Broń', key: 'Klucz', keepsake: 'Pamiątka',
};
export const ITEM_EFFECTS = {
  none: 'Nic, to pamiątka',
  calm: 'Zmniejsza złość przeciwnika',
  shield: 'Chroni przed zamiarem przeciwnika',
  delay: 'Opóźnia zamiar o turę',
  boost: 'Wzmacnia następny pomysł drużyny',
  hint: 'Daje podpowiedź',
  unlock: 'Otwiera zamknięte miejsce',
  reveal: 'Odkrywa ukryte miejsce',
};
export const PATHS = {
  heart: { name: 'Serce', hint: 'rozmowa, pomoc, prezent', icon: 'heart' },
  trick: { name: 'Spryt', hint: 'podstęp, otoczenie, zagadka', icon: 'star' },
  brave: { name: 'Odwaga', hint: 'zabawowe wyzwanie, ruch', icon: 'flag' },
};
export const WEATHER = { rain: 'Deszcz', wind: 'Wiatr', dusk: 'Zmierzch' };

const look = (o = {}) => ({ shape: 'cat', color: COLORS[0], hat: 'none', ...o });

export const make = {
  maps: (o = {}) => ({
    id: uid(), name: 'Okolica', kind: 'geo', layer: 'osm', image: '', width: 1000, height: 700,
    view: { lat: 52.1, lng: 19.4, zoom: 6 }, note: '', ...o,
  }),
  places: (o = {}) => ({
    id: uid(), map: '', name: 'Tajemnicze miejsce', real: '', pos: [], color: '', trigger: 'gps', radius: 15,
    who: [], items: [], hidden: false, read: '', secret: '', prep: '', rainPlan: '',
    weather: { rain: '', wind: '', dusk: '' }, image: '', ...o,
  }),
  areas: (o = {}) => ({
    id: uid(), map: '', name: 'Nowa kraina', real: '', points: [], color: COLORS[2], nogo: false,
    read: '', secret: '', ...o,
  }),
  routes: (o = {}) => ({
    id: uid(), map: '', name: 'Nowa trasa', points: [], color: '#2b2458', note: '', ...o,
  }),
  chars: (o = {}) => ({
    id: uid(), name: 'Nowa postać', role: 'npc', look: look(), image: '', want: '', secret: '',
    greeting: '', hint: '', farewell: '', rumor: '', jokes: [], acting: '', costume: '', trust: 0, ...o,
  }),
  enemies: (o = {}) => ({
    id: uid(), name: 'Nowy przeciwnik', look: look({ shape: 'goblin', color: COLORS[2] }), image: '',
    want: '', secret: '', greeting: '', acting: '', costume: '', mood: 5,
    intents: [], paths: { heart: path(), trick: path(), brave: path() },
    weakTo: [], repeatLine: '', happyEnd: '', ...o,
  }),
  items: (o = {}) => ({
    id: uid(), name: 'Nowy przedmiot', icon: 'star', kind: 'tool', effect: 'none', power: 1, uses: 1,
    desc: '', prop: '', image: '', ...o,
  }),
};
export function path(o = {}) { return { idea: '', reaction: '', ending: '', ...o }; }
export const intent = (o = {}) => ({ id: uid(), says: '', does: '', ...o });

export function newProject(o = {}) {
  const now = Date.now();
  const map = make.maps();
  return {
    format: FORMAT, version: VERSION, id: uid(), name: 'Nowa przygoda', summary: '', players: 2, minutes: 45,
    created: now, updated: now, mainMap: map.id,
    maps: [map], places: [], areas: [], routes: [], chars: [], enemies: [], items: [],
    quests: [], boards: [], vars: [], assets: {}, ...o,
  };
}

export const label = (o) => (o?.name || '').trim() || 'Bez nazwy';
