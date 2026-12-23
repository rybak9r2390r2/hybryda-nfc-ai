// Rozgrywka: zwykły obiekt, który można zapisać. Jedyną drogą zmiany jest act(projekt, rozgrywka, akcja).
import { produce } from 'immer';
import { find, beings } from '../model/edit.js';
import { END, uid, label } from '../model/schema.js';
import { OOPS } from '../data/oops.js';
import { allowed, apply, give, has, note, reveal, sparks } from './rules.js';
import * as meet from './meet.js';
import { walkOn } from './walk.js';

export const hero = (o = {}) => ({ id: uid(), name: 'Bohater', gift: 'heart', stars: 0, mission: '', ...o });

export function newPlay(p, { heroes = [], now = Date.now() } = {}) {
  const play = {
    id: uid(), project: p.id, started: now, heroes, sparks: 1, weather: '', items: {}, found: {}, trust: {}, revealed: {}, visited: {}, met: {}, asked: {}, made: {}, solved: {}, walk: {}, news: [], venue: p.venue,
    vars: Object.fromEntries(p.vars.map((v) => [v.id, v.start])), quests: {}, rumors: [], hints: {}, scene: null, talk: null, meet: null, over: null, log: [],
  };
  for (const c of p.chars) if (c.trust) play.trust[c.id] = c.trust;
  return produce(play, (d) => { wake(p, d); d.news = []; });
}

const running = (play, id) => play.quests[id]?.state === 'on';
export const stepNow = (p, play, quest) => find(p, 'quests', quest)?.steps.find((s) => s.id === play.quests[quest]?.step);

/** Rozpoczyna misje, których warunki właśnie się spełniły. */
function wake(p, play) { for (const q of p.quests) if (q.auto && !play.quests[q.id] && q.steps.length && allowed(p, play, q.needs)) begin(p, play, q.id); }
function begin(p, play, id, at = 0) {
  const q = find(p, 'quests', id);
  if (!q?.steps.length || play.quests[id]) return;
  play.quests[id] = { state: 'on', step: '', ending: '' };
  (play.news ??= []).push(id);
  note(play, 'quest', `Zaczyna się misja „${label(q)}”.`);
  enter(p, play, q, at);
}
/** Wchodzi w krok o danym numerze. Kroki z niespełnionym warunkiem są pomijane. */
function enter(p, play, q, i) {
  // Rzecz zrobiona wcześniej nie wraca jako kłopot do rozwiązania.
  while (i < q.steps.length && (!allowed(p, play, q.steps[i].needs) || (q.steps[i].kind === 'make' && play.made?.[q.steps[i].ref]))) i++;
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

/** Składa przepis: składniki znikają, pojawia się nowa rzecz, a kroki, które na nią czekały, idą dalej. */
function craft(p, play, r) {
  if ((play.made ??= {})[r.id]) return;
  play.made[r.id] = true;
  r.parts.forEach((id) => { delete play.items[id]; });
  give(p, play, r.result);
  const thing = find(p, 'items', r.result);
  note(play, 'made', `Z kilku rzeczy powstaje: ${label(thing || r)}.`, { made: label(thing || r) });
  play.scene = { title: `Udało się: ${label(thing || r)}!`, text: r.success || thing?.desc || 'Działa!', tip: r.real };
  apply(p, play, r.effects, (id) => begin(p, play, id));
  for (const q of p.quests) { const s = running(play, q.id) && stepNow(p, play, q.id); if (s?.kind === 'make' && s.ref === r.id) complete(p, play, q, s); }
}
/** Podejrzany z finału razem z krokiem, w którym drużyna teraz stoi. */
function accused(p, d, a) {
  const s = stepNow(p, d, a.quest), x = running(d, a.quest) && s?.kind === 'finale' && s.suspects.find((y) => y.id === a.suspect);
  return x ? { s, x, who: label(beings(p).find((c) => c.id === x.who) || { name: 'Podejrzany' }) } : null;
}
const ALONE = ['riddle', 'choice', 'meet', 'finale'];
const ACTIONS = {
  start: (p, d, a) => begin(p, d, a.quest),
  /** Do prób: ustawia misję od razu na wybranym kroku. */
  jump: (p, d, a) => { delete d.quests[a.quest]; d.over = null; const q = find(p, 'quests', a.quest), i = q?.steps.findIndex((s) => s.id === a.step); if (i >= 0) begin(p, d, q.id, i); },
  done: (p, d, a) => { const s = stepNow(p, d, a.quest); if (running(d, a.quest) && s && !ALONE.includes(s.kind)) { const r = s.kind === 'make' && find(p, 'recipes', s.ref); if (r) craft(p, d, r); else complete(p, d, find(p, 'quests', a.quest), s); } },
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
  combine: (p, d, a) => {
    const ids = [...new Set(a.items)]; if (ids.length < 2 || !ids.every((id) => has(d, id))) return;
    const r = p.recipes.find((x) => !d.made?.[x.id] && x.parts.length === ids.length && x.parts.every((id) => ids.includes(id)));
    if (r) return craft(p, d, r);
    const close = p.recipes.find((x) => x.miss && !d.made?.[x.id] && x.parts.some((id) => ids.includes(id)));
    note(d, 'oops', `Nieudane połączenie: ${ids.map((id) => label(find(p, 'items', id))).join(', ')}.`);
    d.scene = { title: 'Prawie wynalazek', text: close?.miss || OOPS[d.log.length % OOPS.length] };
  },
  /** Finał: dzieci pokazują podejrzanemu trop. */
  show: (p, d, a) => {
    const c = accused(p, d, a), clue = find(p, 'items', a.clue); if (!c || !clue || !has(d, a.clue)) return;
    const r = c.x.answers.find((y) => y.clue === a.clue), text = r?.text || c.x.excuse || 'To? Pierwsze widzę!';
    d.scene = { title: `${c.who} ogląda: ${label(clue)}`, text, right: !!r?.right };
    if (r?.right && !(d.solved ??= {})[c.x.id]) { d.solved[c.x.id] = true; note(d, 'solved', `${c.who} zdradza swoją tajemnicę.`, { confess: c.who, said: text }); }
  },
  /** Finał: dzieci wskazują winnego. Pomyłka daje podpowiedź i Iskrę, nigdy przegraną. */
  accuse: (p, d, a) => {
    const c = accused(p, d, a); if (!c) return; const { s, x, who } = c;
    if (x.guilty) { note(d, 'solved', `Zagadka rozwiązana. To ${who}!`, { culprit: who, said: x.accused }); complete(p, d, find(p, 'quests', a.quest), s); d.scene = { title: `To ${who}!`, text: x.accused || 'Tak, to ja. Już wszystko opowiem.', right: true }; return; }
    const n = d.hints[s.id] || 0, extra = s.hints[n]; if (extra) d.hints[s.id] = n + 1;
    note(d, 'oops', `Pomyłka: ${who} ma alibi.`); sparks(d, 1);
    d.scene = { title: `${who} ma alibi`, text: x.accused || 'To nie ja! Mam alibi!', tip: extra && `Nowa podpowiedź: ${extra}` };
  },
  news: (p, d) => { d.news = []; },
  venue: (p, d, a) => { d.venue = a.value; },
  hint: (p, d, a) => { const s = stepNow(p, d, a.quest); if (s && (d.hints[s.id] || 0) < s.hints.length) d.hints[s.id] = (d.hints[s.id] || 0) + 1; },
  walk: (p, d, a) => walkOn(p, d, a.char),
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
    (d.asked ??= {})[c.id] = true;
    d.talk = { char: c.id, node: n?.id || '', rumor: r?.text || (Object.values(d.quests).some((q) => q.state === 'done') ? c.rumor : ''), said: '', used: [] };
    note(d, 'talk', `Rozmowa: ${label(c)}.`, { who: label(c) });
  },
  reply: (p, d, a) => {
    const n = find(p, 'chars', d.talk?.char)?.talk.find((x) => x.id === d.talk.node), o = n?.options.find((x) => x.id === a.option);
    if (!o || !allowed(p, d, o.needs)) return;
    apply(p, d, o.effects, (id) => begin(p, d, id));
    d.talk.same = !!o.reaction && o.next === n.id; // po reakcji wraca do tych samych pytań, więc nie powtarza swojej kwestii
    d.talk.rumor = ''; d.talk.said = o.reaction; (d.talk.used ??= []).push(o.id);
    d.talk.node = o.next === END ? '' : o.next; d.talk.over = !d.talk.node;
  },
  /** Rozmowa, która sama dobiegła końca, zalicza krok misji. Przerwaną zalicza prowadzący. */
  bye: (p, d) => {
    const t = d.talk; d.talk = null; if (!t?.over) return;
    for (const q of p.quests) { const s = running(d, q.id) && stepNow(p, d, q.id); if (s?.kind === 'talk' && s.ref === t.char) complete(p, d, q, s); }
  },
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
