// Sprawdza misje, rozmowy i plansze bez uruchamiania przygody.
import { find, free, usedIn } from './edit.js';
import { STEPS, END, SOLID, label } from './schema.js';
import { refs } from './refs.js';
import { explore } from '../engine/explore.js';

export const stepName = (p, s) => s.name.trim() || [STEPS[s.kind].name, label(find(p, STEPS[s.kind].ref || 'places', STEPS[s.kind].ref ? s.ref : s.place) || { name: '' })].filter((x) => x !== 'Bez nazwy').join(': ');

/** Dokąd da się przejść z kroku i. -1 oznacza koniec misji. */
export function exits(steps, i) {
  const s = steps[i], out = new Set();
  if (s.kind === 'end') return [-1];
  const add = (next) => {
    let j = next === END ? -1 : next ? steps.findIndex((x) => x.id === next) : i + 1;
    // Krok z warunkiem może zostać pominięty, więc droga prowadzi też do następnego.
    while (j >= 0 && j < steps.length && steps[j].needs.length) { out.add(j); j++; }
    out.add(j < steps.length ? j : -1);
  };
  const good = s.kind === 'riddle' ? s.options.filter((o) => o.good || o.next) : s.kind === 'choice' ? s.options : [];
  if (good.length) good.forEach((o) => add(o.next || s.next)); else add(s.next);
  return [...out];
}
function reach(steps) {
  const seen = new Set(), go = [0];
  while (go.length && steps.length) { const i = go.pop(); if (i < 0 || seen.has(i)) continue; seen.add(i); go.push(...exits(steps, i)); if (i === 0 && steps[0].needs.length) go.push(1); }
  return seen;
}
function finale(s, at) {
  if (!s.suspects.some((x) => x.guilty)) at('stop', 'nikt nie jest winny, więc finału nie da się skończyć.');
  if (s.suspects.length < 2) at('warn', 'dodaj co najmniej dwoje podejrzanych.');
  if (s.suspects.some((x) => !x.who)) at('warn', 'jeden z podejrzanych nie ma wybranej postaci.');
  if (s.suspects.some((x) => !x.accused.trim())) at('warn', 'ktoś nie ma odpowiedzi na oskarżenie.');
  if (s.suspects.some((x) => !x.answers.some((a) => a.right))) at('tip', 'ktoś nie ma tropu, po którym zdradza swoją tajemnicę.');
  if (!s.hints.length) at('tip', 'po pomyłce drużyna nie dostanie podpowiedzi.');
}
function checkRecipes(p, given, say) {
  p.recipes.forEach((r, i) => {
    const at = (level, text) => say(level, `Przepis „${label(r)}”: ${text}`, 'recipes', r);
    if (r.parts.length < 2) at('warn', 'potrzebuje co najmniej dwóch składników.');
    if (!r.result) at('warn', 'nie wybrano, co powstaje.');
    if (!r.trouble.trim()) at('tip', 'opisz kłopot, który rozwiązuje.');
    if (!r.success.trim()) at('tip', 'dodaj tekst po udanym połączeniu.');
    for (const id of r.parts) if (!given.has(id)) at('warn', `składnika „${label(find(p, 'items', id))}” nie da się zdobyć.`);
    if (r.parts.length && p.recipes.slice(0, i).some((x) => x.parts.length === r.parts.length && x.parts.every((id) => r.parts.includes(id)))) at('warn', 'inny przepis ma te same składniki.');
  });
}
/** Czy postacie zauważają, co powiedziały dzieci. */
function reactions(p, say) {
  for (const c of p.chars) c.talk.forEach((n, i) => {
    const mute = n.options.filter((o) => !o.reaction.trim()), name = (o) => `„${o.text.trim() || '…'}”`;
    const last = mute.filter((o) => !c.talk.some((x) => x.id === o.next)), same = mute.filter((o) => !last.includes(o) && n.options.some((x) => x !== o && x.next === o.next));
    if (last.length) say('warn', `Rozmowa: ${label(c)}, wypowiedź ${i + 1}: brakuje reakcji na ${last.map(name).join(', ')}.`, 'chars', c);
    if (same.length) say('warn', `Rozmowa: ${label(c)}, wypowiedź ${i + 1}: różne odpowiedzi prowadzą do tych samych słów. Dodaj reakcję na ${same.map(name).join(', ')}.`, 'chars', c);
  });
}
export function checkStory(p, say) {
  if (!p.quests.length) say('warn', 'Nie ma jeszcze żadnej misji. Bez niej przygoda nie ma początku ani końca.');
  else if (!p.quests.some((q) => q.main)) say('warn', 'Żadna misja nie jest główna, więc przygoda nie będzie wiedzieć, kiedy się skończyć.', 'quests', p.quests[0]);
  else if (!p.quests.some((q) => q.auto && !q.needs.length)) say('tip', 'Żadna misja nie zaczyna się sama. Pierwszą uruchomisz ręcznie.');
  const all = refs(p), started = new Set(all.filter((r) => r.rule?.kind === 'quest' && !('not' in r.rule)).map((r) => r.id));

  for (const q of p.quests) {
    const at = (level, i, text) => say(level, `Misja „${label(q)}”, krok ${i + 1}: ${text}`, 'quests', q, q.steps[i].id);
    if (!q.steps.length) { say('stop', `Misja „${label(q)}” nie ma kroków.`, 'quests', q); continue; }
    if (!q.auto && !started.has(q.id)) say('tip', `Misji „${label(q)}” nic nie uruchamia. Zaczniesz ją ręcznie.`, 'quests', q);
    q.steps.forEach((s, i) => {
      const K = STEPS[s.kind];
      if (K.ref && !s.ref) at(['meet', 'talk', 'make'].includes(s.kind) ? 'stop' : 'warn', i, { chars: 'nie wybrano postaci.', items: 'nie wybrano przedmiotu.', boards: 'nie wybrano spotkania.', recipes: 'nie wybrano przepisu.' }[K.ref]);
      if (s.kind === 'go' && !s.place) at('stop', i, 'nie wybrano miejsca, do którego idą.');
      if (s.kind === 'riddle') { if (!s.options.some((o) => o.good)) at('stop', i, 'zagadka nie ma dobrej odpowiedzi.'); if (!s.options.some((o) => !o.good)) at('tip', i, 'dodaj zabawną złą odpowiedź.'); if (!s.hints.length) at('tip', i, 'zagadka nie ma podpowiedzi.'); }
      if (s.kind === 'finale') finale(s, (level, text) => at(level, i, text));
      if (s.kind === 'choice' && s.options.length < 2) at('stop', i, 'wybór potrzebuje co najmniej dwóch dróg.');
      if (['story', 'riddle', 'task', 'choice', 'finale', 'end'].includes(s.kind) && !s.read.trim()) at('warn', i, 'nie ma tekstu dla dzieci.');
      if (s.kind === 'task' && !s.calm.trim()) at('tip', i, 'dodaj spokojną wersję zadania.');
      if (s.options.some((o) => !o.text.trim())) at('warn', i, 'jedna z odpowiedzi jest pusta.');
    });
    const seen = reach(q.steps);
    q.steps.forEach((s, i) => { if (!seen.has(i)) at('warn', i, 'żadna droga tu nie prowadzi.'); });
    if (![...seen].some((i) => exits(q.steps, i).includes(-1))) say('stop', `Misja „${label(q)}” krąży w kółko i nigdy się nie kończy.`, 'quests', q);
    else if (!q.steps.some((s) => s.kind === 'end')) say('tip', `Misja „${label(q)}” nie ma zakończenia do przeczytania.`, 'quests', q);
  }
  const sets = (kinds) => new Set(all.filter((r) => r.rule && !('not' in r.rule) && kinds.includes(r.rule.kind)).map((r) => r.id));
  const flags = sets(['flag', 'count']), given = sets(['give']);
  p.quests.forEach((q) => q.steps.forEach((s) => { if (s.kind === 'find') given.add(s.ref); }));
  p.places.forEach((o) => o.items.forEach((i) => given.add(i)));
  p.recipes.forEach((r) => given.add(r.result));
  checkRecipes(p, given, say);
  reactions(p, say);
  const told = new Set();
  for (const r of all) {
    if (!r.rule || !('not' in r.rule) || r.rule.not || told.has(r.id)) continue;
    const v = find(p, 'vars', r.id), it = r.rule.kind === 'item' && find(p, 'items', r.id);
    if (v && !v.start && !flags.has(r.id)) { told.add(r.id); say('warn', `Warunek „${label(v)}” nigdy się nie spełni, bo nic go nie ustawia.`, r.owner, r.obj); }
    if (it && !given.has(r.id)) { told.add(r.id); say('warn', `Warunek wymaga przedmiotu „${label(it)}”, którego nie da się zdobyć.`, r.owner, r.obj); }
  }
  for (const c of p.chars) {
    if (!c.talk.length) continue;
    if (!c.talk.some((n) => n.entry)) say('warn', `Rozmowa: ${label(c)} nie ma wypowiedzi, od której zaczyna.`, 'chars', c);
    const seen = new Set(), go = c.talk.filter((n) => n.entry);
    while (go.length) { const n = go.pop(); if (seen.has(n)) continue; seen.add(n); n.options.forEach((o) => { const t = c.talk.find((x) => x.id === o.next); if (t) go.push(t); }); }
    if (seen.size < c.talk.length && seen.size) say('warn', `Rozmowa: ${label(c)} ma wypowiedzi, do których nie da się dojść (${c.talk.length - seen.size}).`, 'chars', c);
  }
  for (const b of p.boards) {
    if (!b.enemy) say('stop', `Spotkanie „${label(b)}” nie ma przeciwnika.`, 'boards', b);
    if (!usedIn(p, b.id).length) say('tip', `Spotkanie „${label(b)}” nie należy do żadnej misji.`, 'boards', b);
    if (SOLID.includes(b.cells[b.team.join()])) say('warn', `W spotkaniu „${label(b)}” drużyna stoi w murze lub wodzie.`, 'boards', b);
    const seen = new Set([b.team.join()]), go = [b.team];
    while (go.length) { const [x, y] = go.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [x + dx, y + dy]; if (free(b, ...n) && !seen.has(n.join())) { seen.add(n.join()); go.push(n); } } }
    for (const o of b.props) {
      if (![...seen].some((k) => { const [x, y] = k.split(','); return Math.max(Math.abs(x - o.pos[0]), Math.abs(y - o.pos[1])) <= 1; })) say('warn', `W spotkaniu „${label(b)}” drużyna nie dojdzie do: ${label(o)}.`, 'boards', b);
      if (!o.idea.trim()) say('tip', `W spotkaniu „${label(b)}” opisz, do czego służy: ${label(o)}.`, 'boards', b);
    }
  }
}
/** Dokładne sprawdzenie: naprawdę przechodzi przygodę. Wolniejsze, więc tylko na żądanie. */
export function checkRuns(p, say) {
  if (!p.quests.some((q) => q.steps.length)) return null;
  const r = explore(p);
  if (r.stuck) { const q = find(p, 'quests', r.stuck.quest), i = q.steps.findIndex((s) => s.id === r.stuck.step); say('stop', `Misja „${label(q)}” może utknąć na kroku ${i + 1}: żadna odpowiedź nie jest wtedy dostępna.`, 'quests', q, r.stuck.step); }
  if (!r.full) return r;
  for (const q of p.quests) {
    if (![...r.steps].some((id) => q.steps.some((s) => s.id === id))) { if (q.auto && q.steps.length) say('warn', `Misja „${label(q)}” nigdy się sama nie zacznie, bo jej warunki się nie spełniają.`, 'quests', q); continue; }
    q.steps.forEach((s, i) => { if (!r.steps.has(s.id)) say('warn', `Misja „${label(q)}”, krok ${i + 1}: przeszedłem wszystkie drogi i tu nie dotarłem. Sprawdź warunki.`, 'quests', q, s.id); });
  }
  return r;
}
