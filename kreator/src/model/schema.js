// Opis danych projektu. Każda fabryka zwraca kompletny obiekt z wartościami domyślnymi,
// a normalize.js używa ich do uzupełniania starszych lub uszkodzonych plików.
export const FORMAT = 'dolina-kreator';
export const VERSION = 1;

// Nie crypto.randomUUID, bo przeglądarka ukrywa je na stronach bez HTTPS, a tak działa telefon w domowym Wi-Fi.
export const uid = () => [...crypto.getRandomValues(new Uint8Array(6))].map((b) => b.toString(16).padStart(2, '0')).join('');

/** Listy w projekcie i ich nazwy w interfejsie. */
export const COLL = {
  places: { one: 'Miejsce', many: 'Miejsca', add: 'Nowe miejsce', icon: 'pin', onMap: true },
  areas: { one: 'Obszar', many: 'Obszary', add: 'Nowy obszar', icon: 'area', onMap: true },
  routes: { one: 'Trasa', many: 'Trasy', add: 'Nowa trasa', icon: 'route', onMap: true },
  chars: { one: 'Postać', many: 'Postacie', add: 'Nowa postać', icon: 'paw' },
  enemies: { one: 'Przeciwnik', many: 'Przeciwnicy', add: 'Nowy przeciwnik', icon: 'foe' },
  items: { one: 'Przedmiot', many: 'Przedmioty', add: 'Nowy przedmiot', icon: 'bag' },
  recipes: { one: 'Przepis', many: 'Przepisy', add: 'Nowy przepis', icon: 'hammer' },
  quests: { one: 'Misja', many: 'Misje', add: 'Nowa misja', icon: 'flag' },
  boards: { one: 'Spotkanie', many: 'Spotkania', add: 'Nowe spotkanie', icon: 'grid' },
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
/** Trop trafia do notesu detektywa zamiast do zwykłych rzeczy. */
export const CLUE = 'clue';
export const VENUES = { out: 'W ogrodzie', home: 'W domu' };
export const ITEM_KINDS = {
  tool: 'Narzędzie', gift: 'Dar', spell: 'Zaklęcie', weapon: 'Broń', key: 'Klucz', keepsake: 'Pamiątka', clue: 'Trop',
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
    who: [], items: [], hidden: false, read: '', secret: '', prep: '', rainPlan: '', homePrep: '',
    weather: { rain: '', wind: '', dusk: '' }, image: '', ...o,
  }),
  areas: (o = {}) => ({
    id: uid(), map: '', name: 'Nowa kraina', real: '', points: [], color: COLORS[2], nogo: false,
    read: '', secret: '', ...o,
  }),
  routes: (o = {}) => ({
    id: uid(), map: '', name: 'Nowa trasa', points: [], color: '#2b2458', note: '', who: '', stops: [], ...o,
  }),
  chars: (o = {}) => ({
    id: uid(), name: 'Nowa postać', role: 'npc', look: look(), image: '', want: '', secret: '',
    greeting: '', hint: '', farewell: '', rumor: '', jokes: [], acting: '', costume: '', trust: 0, talk: [], ...o,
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
  /** Kłopot, składniki i to, co z nich powstaje. `miss` to scenka, gdy czegoś brakuje. */
  recipes: (o = {}) => ({
    id: uid(), name: 'Nowy przepis', trouble: '', parts: [], result: '', real: '', success: '', miss: '', effects: [], ...o,
  }),
  quests: (o = {}) => ({
    id: uid(), name: 'Nowa misja', giver: '', main: false, auto: true, needs: [], steps: [], ...o,
  }),
  boards: (o = {}) => ({
    id: uid(), name: 'Nowe spotkanie', enemy: '', place: '', mood: 0, cols: 6, rows: 5, cells: {},
    team: [0, 2], foe: [5, 2], props: [], phases: [], read: '', setup: '', ...o,
  }),
};
/** Przystanek na trasie postaci. `says` czyta się na głos, gdy postać tam dojdzie. */
export const stop = (o = {}) => ({ id: uid(), place: '', says: '', ...o });
export function path(o = {}) { return { idea: '', reaction: '', ending: '', ...o }; }
export const intent = (o = {}) => ({ id: uid(), says: '', does: '', effect: 'none', ...o });

/** Klocki misji. `ref` mówi, na co wskazuje pole step.ref. */
export const STEPS = {
  story: { name: 'Scena', icon: 'book', does: 'Czytasz i gracie dalej' },
  go: { name: 'Dojście', icon: 'pin', does: 'Drużyna szuka miejsca na mapie' },
  talk: { name: 'Rozmowa', icon: 'talk', ref: 'chars', does: 'Odgrywasz postać, dzieci pytają' },
  find: { name: 'Znalezienie', icon: 'bag', ref: 'items', does: 'Szukają schowanej rzeczy' },
  riddle: { name: 'Zagadka', icon: 'bulb', does: 'Zła odpowiedź uruchamia scenkę' },
  task: { name: 'Zadanie', icon: 'star', does: 'Ruch, pokaz, wspólna próba' },
  choice: { name: 'Wybór', icon: 'route', does: 'Drużyna decyduje, co dalej' },
  meet: { name: 'Spotkanie', icon: 'foe', ref: 'boards', does: 'Plansza i przeciwnik' },
  make: { name: 'Łączenie rzeczy', icon: 'hammer', ref: 'recipes', does: 'Z kilku rzeczy powstaje nowa' },
  finale: { name: 'Wielki finał', icon: 'search', does: 'Zebranie podejrzanych i wskazanie winnego' },
  end: { name: 'Zakończenie', icon: 'flag', does: 'Finał tej drogi' },
};
/** Warunki i skutki. `coll` to lista, z której wybiera się `ref`; bez niej liczy się sama wartość. */
export const CONDS = {
  flag: { name: 'Zdarzyło się', coll: 'vars' }, count: { name: 'Licznik ma co najmniej', coll: 'vars', num: true },
  item: { name: 'Mają przedmiot', coll: 'items' }, quest: { name: 'Skończyli misję', coll: 'quests' },
  path: { name: 'Przeciwnik pokonany drogą', coll: 'enemies', of: 'path' }, trust: { name: 'Zaufanie postaci co najmniej', coll: 'chars', num: true },
  weather: { name: 'Pogoda', of: 'weather' },
};
export const EFFECTS = {
  flag: { name: 'Zapamiętaj, że', coll: 'vars' }, unflag: { name: 'Zapomnij, że', coll: 'vars' }, count: { name: 'Zmień licznik o', coll: 'vars', num: true },
  give: { name: 'Daj przedmiot', coll: 'items' }, take: { name: 'Zabierz przedmiot', coll: 'items' },
  trust: { name: 'Zmień zaufanie o', coll: 'chars', num: true }, reveal: { name: 'Odkryj miejsce', coll: 'places' },
  quest: { name: 'Rozpocznij misję', coll: 'quests' }, spark: { name: 'Dodaj Iskry', num: true }, weather: { name: 'Zmień pogodę', of: 'weather' },
};
/** Kiedy warunek lub skutek używa flagi, a kiedy licznika. */
export const varKind = (k) => (k === 'count' ? 'number' : 'flag');
export const FOE_EFFECTS = {
  none: 'Tylko to, co opisane', mood: 'Złość rośnie o 1', spark: 'Drużyna traci Iskrę',
  heart: 'Blokuje Serce na turę', trick: 'Blokuje Spryt na turę', brave: 'Blokuje Odwagę na turę',
};
export const TILES = { wall: 'Mur', water: 'Woda', bush: 'Zarośla', mist: 'Mgła', light: 'Światło', goal: 'Cel' };
export const SOLID = ['wall', 'water'];
export const END = 'end';

export const step = (o = {}) => ({
  id: uid(), kind: 'story', name: '', place: '', ref: '', read: '', secret: '', calm: '', hints: [],
  options: [], needs: [], effects: [], next: '', rumor: '', suspects: [], ...o,
});
/** Podejrzany w wielkim finale. `accused` mówi, gdy dzieci wskażą go jako winnego, `excuse`, gdy trop go nie dotyczy. */
export const suspect = (o = {}) => ({ id: uid(), who: '', guilty: false, opens: '', excuse: '', accused: '', answers: [], ...o });
/** Odpowiedź na pokazany trop. `right` oznacza, że podejrzany przyznaje się wtedy do swojej tajemnicy. */
export const answer = (o = {}) => ({ id: uid(), clue: '', text: '', right: false, ...o });
export const option = (o = {}) => ({ id: uid(), text: '', good: false, scene: '', next: '', needs: [], effects: [], ...o });
export const node = (o = {}) => ({ id: uid(), says: '', entry: false, needs: [], options: [], ...o });
export const reply = (o = {}) => ({ id: uid(), text: '', reaction: '', next: '', needs: [], effects: [], ...o });
export const cond = (o = {}) => ({ id: uid(), kind: 'flag', ref: '', not: false, value: 1, ...o });
export const effect = (o = {}) => ({ id: uid(), kind: 'flag', ref: '', value: 1, ...o });
export const variable = (o = {}) => ({ id: uid(), name: 'Nowe zdarzenie', kind: 'flag', start: 0, ...o });
export const prop = (o = {}) => ({ id: uid(), name: 'Coś przydatnego', icon: 'star', pos: [2, 2], path: 'trick', power: 1, uses: 1, idea: '', reaction: '', ...o });
export const phase = (o = {}) => ({ id: uid(), at: 3, says: '', likes: '', ...o });

export function newProject(o = {}) {
  const now = Date.now();
  const map = make.maps();
  return {
    format: FORMAT, version: VERSION, id: uid(), name: 'Nowa przygoda', summary: '', players: 2, minutes: 45, venue: 'out',
    created: now, updated: now, mainMap: map.id,
    maps: [map], places: [], areas: [], routes: [], chars: [], enemies: [], items: [], recipes: [],
    quests: [], boards: [], vars: [], missions: [], assets: {}, ...o,
  };
}

/** Gdzie to jest i co przygotować: w ogrodzie albo w domu. */
export const spot = (o, venue) => (venue === 'home' ? { real: o.rainPlan || o.real, prep: o.homePrep || o.prep } : { real: o.real, prep: o.prep });
export const label = (o) => (o?.name || '').trim() || 'Bez nazwy';
