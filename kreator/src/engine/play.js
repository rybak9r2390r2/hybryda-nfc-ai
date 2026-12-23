// Rozgrywka: zwykły obiekt, który można zapisać. Jedyną drogą zmiany jest act(projekt, rozgrywka, akcja).
import { produce } from 'immer';
import { find } from '../model/edit.js';
import { END, uid, label } from '../model/schema.js';
import { allowed, apply, give, has, note, reveal, sparks } from './rules.js';
import * as meet from './meet.js';

export const hero = (o = {}) => ({ id: uid(), name: 'Bohater', gift: 'heart', stars: 0, mission: '', ...o });

export function newPlay(p, { heroes = [], now = Date.now() } = {}) {
  const play = {
    id: uid(), project: p.id, started: now, heroes, sparks: 1, weather: '', items: {}, found: {}, trust: {}, revealed: {}, visited: {}, met: {},
    vars: Object.fromEntries(p.vars.map((v) => [v.id, v.start])), quests: {}, rumors: [], hints: {}, scene: null, talk: null, meet: null, over: null, log: [],
  };
  for (const c of p.chars) if (c.trust) play.trust[c.id] = c.trust;
  return produce(play, (d) => { wake(p, d); });
}

const running = (play, id) => play.quests[id]?.state === 'on';
export const stepNow = (p, play, quest) => find(p, 'quests', quest)?.steps.find((s) => s.id === play.quests[quest]?.step);

/** Rozpoczyna misje, których warunki właśnie się spełniły. */
function wake(p, play) { for (const q of p.quests) if (q.auto && !play.quests[q.id] && q.steps.length && allowed(p, play, q.needs)) begin(p, play, q.id); }
function begin(p, play, id, at = 0) {
  const q = find(p, 'quests', id);
  if (!q?.steps.length || play.quests[id]) return;
  play.quests[id] = { state: 'on', step: '', ending: '' };
  note(play, 'quest', `Zaczyna się misja „${label(q)}”.`);
  enter(p, play, q, at);
}
/** Wchodzi w krok o danym numerze. Kroki z niespełnionym warunkiem są pomijane. */
function enter(p, play, q, i) {
  while (i < q.steps.length && !allowed(p, play, q.steps[i].needs)) i++;
  const s = q.steps[i];
  if (!s) return finish(p, play, q, '');
  play.quests[q.id].step = s.id;
  if (s.place) reveal(p, play, s.place);
}
function follow(p, play, q, s, next) {
  const to = next || s.next;
  if (to === END) return finish(p, play, q, '');
  const j = q.steps.findIndex((x) => x.id === to);
  enter(p, play, q, j >= 0 ? j : q.steps.indexOf(s) + 1);
}
function finish(p, play, q, ending) {
  Object.assign(play.quests[q.id], { state: 'done', step: '', ending });
  note(play, 'quest', `Koniec misji: ${label(q)}.`);
  if (q.main) play.over = { quest: q.id, ending };
}
function complete(p, play, q, s, next = '', extra = []) {
  if (s.place) play.visited[s.place] = true;
  if (s.kind === 'find' && s.ref) give(p, play, s.ref);
  if (s.name || s.kind === 'go') note(play, 'step', s.name || `Drużyna dotarła do: ${label(find(p, 'places', s.place))}.`, s.kind === 'task' ? { task: s.name } : s.kind === 'go' ? { place: label(find(p, 'places', s.place)) } : {});
  if (s.rumor) play.rumors.push({ text: s.rumor, heard: '' });
  const start = (id) => begin(p, play, id);
  apply(p, play, extra, start); apply(p, play, s.effects, start);
  if (s.kind === 'end') finish(p, play, q, s.id); else follow(p, play, q, s, next);
}

const ACTIONS = {
  start: (p, d, a) => begin(p, d, a.quest),
  /** Do prób: ustawia misję od razu na wybranym kroku. */
  jump: (p, d, a) => { delete d.quests[a.quest]; d.over = null; const q = find(p, 'quests', a.quest), i = q?.steps.findIndex((s) => s.id === a.step); if (i >= 0) begin(p, d, q.id, i); },
  done: (p, d, a) => { const s = stepNow(p, d, a.quest); if (running(d, a.quest) && s && !['riddle', 'choice', 'meet'].includes(s.kind)) complete(p, d, find(p, 'quests', a.quest), s); },
  /** Prowadzący zawsze może przepuścić drużynę dalej. */
  skip: (p, d, a) => { const s = stepNow(p, d, a.quest); if (running(d, a.quest) && s) { if (d.meet?.quest === a.quest) d.meet = null; const good = s.options.find((o) => o.good) ; complete(p, d, find(p, 'quests', a.quest), s, good?.next, good?.effects); } },
  answer: (p, d, a) => {
    const q = find(p, 'quests', a.quest), s = stepNow(p, d, a.quest), o = s?.options.find((x) => x.id === a.option);
    if (!running(d, a.quest) || !o || !allowed(p, d, o.needs)) return;
    if (o.scene) d.scene = { title: o.text, text: o.scene };
    if (s.kind === 'riddle' && !o.good) {
      note(d, 'oops', `Odpowiedź „${o.text}”. ${o.scene}`, { answer: o.text, scene: o.scene }); sparks(d, 1); apply(p, d, o.effects, (id) => begin(p, d, id));
      if (o.next) follow(p, d, q, s, o.next);
      return;
    }
    note(d, 'pick', `${s.kind === 'riddle' ? 'Dobra odpowiedź' : 'Wybór drużyny'}: ${o.text}.`, { choice: o.text, riddle: s.kind === 'riddle', scene: o.scene });
    complete(p, d, q, s, o.next, o.effects);
  },
  hint: (p, d, a) => { const s = stepNow(p, d, a.quest); if (s && (d.hints[s.id] || 0) < s.hints.length) d.hints[s.id] = (d.hints[s.id] || 0) + 1; },
  scene: (p, d) => { d.scene = null; },
  visit: (p, d, a) => { if (!d.visited[a.place]) { d.visited[a.place] = true; note(d, 'place', `Odkryte miejsce: ${label(find(p, 'places', a.place))}.`); } },
  take: (p, d, a) => give(p, d, a.item),
  drop: (p, d, a) => { delete d.items[a.item]; },
  use: (p, d, a) => {
    if (d.meet) return meet.useItem(p, d, a.item);
    const i = find(p, 'items', a.item); if (!i || !has(d, a.item)) return;
    const hidden = i.effect === 'reveal' && p.places.find((o) => o.hidden && !d.revealed[o.id]);
    if (i.effect === 'reveal' && !hidden) { d.scene = { title: label(i), text: 'Nie ma już nic do odkrycia.' }; return; }
    if (hidden) reveal(p, d, hidden.id);
    if (d.items[a.item] > 0 && --d.items[a.item] === 0) delete d.items[a.item];
    note(d, 'item', `Użyta rzecz: ${label(i)}.`);
    d.scene = { title: label(i), text: hidden ? `Na mapie pojawia się: ${label(hidden)}.` : i.desc || 'Zadziałało!' };
  },
  talk: (p, d, a) => {
    const c = find(p, 'chars', a.char); if (!c) return;
    const n = c.talk.find((x) => x.entry && allowed(p, d, x.needs)), r = d.rumors.find((x) => !x.heard);
    if (r) r.heard = c.id;
    d.talk = { char: c.id, node: n?.id || '', rumor: r?.text || (Object.values(d.quests).some((q) => q.state === 'done') ? c.rumor : '') };
    note(d, 'talk', `Rozmowa: ${label(c)}.`, { who: label(c) });
  },
  reply: (p, d, a) => {
    const n = find(p, 'chars', d.talk?.char)?.talk.find((x) => x.id === d.talk.node), o = n?.options.find((x) => x.id === a.option);
    if (!o || !allowed(p, d, o.needs)) return;
    apply(p, d, o.effects, (id) => begin(p, d, id));
    d.talk.rumor = ''; d.talk.node = o.next === END ? '' : o.next; d.talk.over = !d.talk.node;
  },
  bye: (p, d) => { d.talk = null; },
  weather: (p, d, a) => { d.weather = a.value; },
  meet: (p, d, a) => meet.open(p, d, a.board, a.quest),
  idea: meet.idea, prop: (p, d, a) => meet.useProp(p, d, a.prop), foe: meet.foe, move: (p, d, a) => meet.move(p, d, a.who, a.x, a.y),
  kind: (p, d) => { if (d.meet && !d.meet.won) meet.win(p, d, 'kind'); },
  /** Do sprawdzania przygody: spotkanie kończy się wskazaną drogą. */
  settle: (p, d, a) => { meet.open(p, d, a.board, a.quest); if (d.meet) { meet.win(p, d, a.path); leave(p, d); } },
  leave: (p, d) => leave(p, d),
  heroes: (p, d, a) => { d.heroes = a.heroes; },
};
function leave(p, d) {
  const m = d.meet; d.meet = null;
  if (!m?.won || !m.quest) return;
  const s = stepNow(p, d, m.quest);
  if (running(d, m.quest) && s?.kind === 'meet' && s.ref === m.board) complete(p, d, find(p, 'quests', m.quest), s);
}
/** Zwraca nową rozgrywkę. Nieznana lub niemożliwa akcja niczego nie zmienia. */
export function act(p, play, a) {
  return produce(play, (d) => { if (!Object.hasOwn(ACTIONS, a.type)) return; ACTIONS[a.type](p, d, a); wake(p, d); });
}
