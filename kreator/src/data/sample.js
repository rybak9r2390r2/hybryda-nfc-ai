import { newProject, make } from '../model/schema.js';
import { CHARS, ENEMIES, ITEMS } from './library.js';
import { PLAN_SVG, PLAN_W, PLAN_H } from './sampleMap.js';

const pick = (list, name) => structuredClone(list.find((o) => o.name === name));

/** Przykładowa przygoda na narysowanym ogrodzie. Działa bez internetu. */
export function sampleProject() {
  const garden = make.maps({ name: 'Ogród', kind: 'plan', width: PLAN_W, height: PLAN_H, note: 'Przykładowy ogród. Podmień na swój.' });
  const p = newProject({ name: 'Goblin od skarpetek', summary: 'Ktoś ukradł wszystkie lewe skarpetki w Mieście Iskierki. Nela chodzi w dwóch prawych i ciągle skręca w prawo.', maps: [garden], mainMap: garden.id });
  p.assets.garden = { name: 'Ogród.svg', data: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(PLAN_SVG)}` };
  garden.image = 'garden';
  const [nela, owl, stone] = ['Nela', 'Profesor Mądruś', 'Kamyk'].map((n) => make.chars(pick(CHARS, n)));
  const [berry, key, sock] = ['Ciepła Jagoda', 'Mosiężny klucz', 'Lewa skarpetka'].map((n) => make.items(pick(ITEMS, n)));
  const goblin = make.enemies({ ...pick(ENEMIES, 'Skarpetnik'), weakTo: [berry.id] });
  p.chars.push(nela, owl, stone); p.items.push(berry, key, sock); p.enemies.push(goblin);
  const at = (x, y) => [PLAN_H - y, x];
  const place = (o) => p.places.push(make.places({ map: garden.id, trigger: 'manual', ...o }));
  place({ name: 'Poczta Neli', real: 'Ławka przy tarasie', pos: at(215, 500), who: [nela.id], read: 'Na ławce siedzi kotka w za dużym berecie. Obok piętrzą się pudełka, a z każdego wystaje prawa skarpetka.', secret: 'Nela siedzi na pierwszym tropie. Zejdzie, gdy dzieci zawołają „Kontrola kartonu!”.', prep: 'Karton na ławce, pod nim kartka z odciskiem goblińskiej stopy.', rainPlan: 'Karton stoi w przedpokoju.' });
  place({ name: 'Most Mgieł', real: 'Mostek nad strumykiem', pos: at(455, 400), who: [stone.id], read: 'Mgła jest tak gęsta, że słychać w niej kroki. Własne.', secret: 'Kamyk przepuści każdego, kto zapyta go wprost, czy można przejść.', prep: 'Rozłóż trzy kartki jako kamienie.', rainPlan: 'Dywan w korytarzu.' });
  place({ name: 'Dziupla Mądrusia', real: 'Stary dąb', pos: at(690, 235), trigger: 'qr', who: [owl.id], items: [berry.id], read: 'Z dziupli wystaje luneta. Patrzy prosto na was.', secret: 'Odpowiedź na zagadkę: grzebień.', prep: 'Jagoda leży między korzeniami od strony płotu.', rainPlan: 'Regał z książkami.' });
  place({ name: 'Jaskinia Skarpetnika', real: 'Altana', pos: at(800, 500), trigger: 'qr', who: [goblin.id], items: [key.id], read: 'W środku jest ciepło i pachnie praniem. Ktoś pociąga nosem.', secret: 'Goblin sam poprosi o szalik, jeśli dzieci zapytają o nos.', prep: 'Skarpetki rozłożone na sznurku. Klucz w lewej skarpetce.', rainPlan: 'Pod stołem w kuchni.' });
  place({ name: 'Schowek pod Prawym Butem', real: 'Skrzynia przy placu zabaw', pos: at(330, 215), hidden: true, items: [sock.id], read: 'Skrzynia, której wczoraj tu nie było.', prep: 'W skrzyni mały drobiazg dla każdego dziecka.', rainPlan: 'Szafka na buty.' });
  const area = (o) => p.areas.push(make.areas({ map: garden.id, ...o }));
  area({ name: 'Miasto Iskierki', real: 'Trawnik', color: '#ffc93c', points: [at(90, 420), at(320, 400), at(350, 580), at(130, 610)] });
  area({ name: 'Szeptany Gaj', real: 'Zagajnik', color: '#8f7bea', points: [at(560, 90), at(840, 75), at(885, 320), at(600, 345)] });
  area({ name: 'Rzeka Bez Dna', real: 'Strumyk', nogo: true, color: '#e4572e', points: [at(425, 430), at(500, 430), at(540, 660), at(470, 665)] });
  p.routes.push(make.routes({ map: garden.id, name: 'Droga listonoszki', points: [at(215, 500), at(330, 440), at(455, 400), at(640, 380), at(690, 235)] }), make.routes({ map: garden.id, name: 'Ślady goblina', color: '#e4572e', points: [at(690, 235), at(660, 385), at(800, 500)] }));
  const real = make.maps({ name: 'Okolica', note: 'Prawdziwa mapa. Wyszukaj swój park i zaznacz miejsca.' });
  p.maps.push(real);
  return p;
}
