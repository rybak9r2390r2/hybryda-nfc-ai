// Spotkanie z przeciwnikiem. Złość spada do zera i nikt nie ginie.
import { find, free } from '../model/edit.js';
import { PATHS, label } from '../model/schema.js';
import { has, note, sparks } from './rules.js';

/** Ocena pomysłu przez prowadzącego. Nieudany pomysł daje Iskrę, więc też przybliża do celu. */
export const RESULTS = { 0: 'Prawie', 1: 'Udało się', 2: 'Wspaniale' };
export const STARS_PER_LEVEL = 5;
export const level = (hero) => 1 + Math.floor(hero.stars / STARS_PER_LEVEL);

export function open(p, play, boardId, quest = '') {
  const b = find(p, 'boards', boardId), e = b && find(p, 'enemies', b.enemy);
  if (!e || play.meet) return;
  const max = b.mood || e.mood;
  play.talk = null;
  play.meet = {
    board: b.id, enemy: e.id, quest, mood: max, max, round: 1, intent: 0, used: { heart: 0, trick: 0, brave: 0 }, last: '', tries: 0,
    shield: 0, delay: 0, boost: 0, lock: '', gifts: {}, props: Object.fromEntries(b.props.map((o) => [o.id, o.uses || -1])),
    team: [...b.team], foe: [...b.foe], phase: '', says: e.greeting, info: '', won: '',
  };
  note(play, 'meet', `Spotkanie: ${label(e)}.`);
}
const ctx = (p, play) => { const m = play.meet, b = m && find(p, 'boards', m.board), e = m && find(p, 'enemies', m.enemy); return b && e ? { m, b, e } : null; };
export const near = (m, o) => Math.max(Math.abs(m.team[0] - o.pos[0]), Math.abs(m.team[1] - o.pos[1])) <= 1;
export const currentIntent = (e, m) => (e.intents.length ? e.intents[m.intent % e.intents.length] : null);
export const phaseNow = (b, m) => b.phases.find((f) => f.id === m.phase);

/** Ile złości zdejmie pomysł. Osobno, żeby ekran mógł to pokazać przed kliknięciem. */
export function power(p, play, { path, result, hero, spark }) {
  const { m, b } = ctx(p, play), h = play.heroes.find((x) => x.id === hero);
  let n = result + (spark && play.sparks > 0 ? 1 : 0);
  if (!n) return 0;
  if (h && h.gift === path && (m.gifts[h.id] || 0) < level(h)) n++;
  if (phaseNow(b, m)?.likes === path) n++;
  if (m.last === path) n = Math.max(1, n - 1);
  return n + m.boost;
}
function hit(p, play, path, n, says) {
  const { m, b, e } = ctx(p, play);
  if (m.last === path && e.repeatLine) says = e.repeatLine;
  m.last = path; m.used[path]++; m.mood = Math.max(0, m.mood - n); m.says = says || m.says;
  const f = b.phases.filter((x) => m.mood <= x.at && m.mood > 0).sort((x, y) => x.at - y.at)[0];
  if (f && f.id !== m.phase) { m.phase = f.id; if (f.says) m.says = f.says; }
  if (!m.mood) win(p, play, Object.keys(m.used).sort((x, y) => m.used[y] - m.used[x] || (y === path) - (x === path))[0]);
}
export function idea(p, play, a) {
  const c = ctx(p, play);
  if (!c || c.m.won || c.m.lock === a.path || !(a.path in PATHS)) return;
  const { m, e } = c, n = power(p, play, a), h = play.heroes.find((x) => x.id === a.hero);
  m.tries++; m.info = '';
  if (a.spark && play.sparks > 0) sparks(play, -1);
  if (!n) { sparks(play, 1); m.info = 'Prawie! Drużyna dostaje Iskrę.'; return; }
  if (h) { if (h.gift === a.path && (m.gifts[h.id] || 0) < level(h)) m.gifts[h.id] = (m.gifts[h.id] || 0) + 1; if (a.result === 2) h.stars++; }
  m.boost = 0;
  note(play, 'idea', `${h ? `${h.name}: ` : ''}${PATHS[a.path].name}${a.result === 2 ? ', wspaniale' : ''}.`, { hero: h?.name || '', best: a.result === 2, way: a.path });
  m.info = `Złość mniejsza o ${n}.`;
  hit(p, play, a.path, n, e.paths[a.path].reaction);
}
export function useProp(p, play, id) {
  const c = ctx(p, play), o = c?.b.props.find((x) => x.id === id);
  if (!o || c.m.won || !c.m.props[id] || !near(c.m, o) || c.m.lock === o.path) return;
  if (c.m.props[id] > 0) c.m.props[id]--;
  c.m.tries++; c.m.info = `${label(o)}: złość mniejsza o ${o.power}.`;
  note(play, 'idea', `Pomaga otoczenie: ${label(o)}.`);
  hit(p, play, o.path, o.power, o.reaction);
}
export function useItem(p, play, id) {
  const c = ctx(p, play), item = find(p, 'items', id);
  if (!item || !has(play, id) || c.m.won) return;
  const { m, e } = c, weak = e.weakTo.includes(id);
  if (!weak && !['calm', 'shield', 'delay', 'boost', 'hint'].includes(item.effect)) { m.info = `${label(item)} nic tu nie zmienia.`; return; }
  if (play.items[id] > 0 && --play.items[id] === 0) delete play.items[id];
  note(play, 'item', `Użyta rzecz: ${label(item)}.`);
  if (weak || item.effect === 'calm') { const n = item.power * (weak ? 2 : 1); m.info = `${weak ? 'To jego słabość! ' : ''}Złość mniejsza o ${n}.`; m.last = ''; hit(p, play, 'heart', n, e.paths.heart.reaction); }
  else if (item.effect === 'shield') { m.shield++; m.info = 'Następna zapowiedź nie zadziała.'; }
  else if (item.effect === 'delay') { m.delay += item.power; m.info = 'Zapowiedź poczeka.'; }
  else if (item.effect === 'boost') { m.boost += item.power; m.info = `Następny pomysł jest silniejszy o ${item.power}.`; }
  else m.info = e.secret ? `Podpowiedź: ${e.secret}` : 'Nic więcej o nim nie wiadomo.';
}
/** Tura przeciwnika: wykonuje to, co zapowiedział. */
export function foe(p, play) {
  const c = ctx(p, play); if (!c || c.m.won) return;
  const { m, e } = c, i = currentIntent(e, m);
  m.lock = ''; m.round++;
  if (m.delay) { m.delay--; m.info = 'Zapowiedź opóźniona. Przeciwnik traci turę.'; return; }
  m.intent++;
  if (!i) { m.info = 'Przeciwnik się zastanawia.'; return; }
  if (m.shield) { m.shield--; m.info = 'Osłona zadziałała. Nic się nie stało.'; return; }
  m.says = i.says || m.says; m.info = i.does;
  if (i.effect === 'mood') m.mood = Math.min(m.max, m.mood + 1);
  else if (i.effect === 'spark') sparks(play, -1);
  else if (i.effect in PATHS) m.lock = i.effect;
}
export function move(p, play, who, x, y) {
  const c = ctx(p, play); if (!c || !['team', 'foe'].includes(who) || !free(c.b, x, y)) return;
  const other = c.m[who === 'team' ? 'foe' : 'team'];
  if (other[0] !== x || other[1] !== y) c.m[who] = [x, y];
}
export function win(p, play, path) {
  const { m, e } = ctx(p, play);
  m.won = path; m.mood = 0; play.met[e.id] = path;
  m.says = path === 'kind' ? e.happyEnd || 'Rozstajecie się w zgodzie.' : e.paths[path].ending || e.happyEnd || 'Przeciwnik przestaje się złościć.';
  m.info = '';
  note(play, 'win', `${label(e)}: ${m.says}`, { foe: label(e), ending: m.says });
}
