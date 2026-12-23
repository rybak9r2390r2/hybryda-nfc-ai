// Rola dla dorosłego: z całej przygody wybiera tylko to, co dotyczy jednej postaci.
import { find, beings } from './edit.js';
import { label, spot } from './schema.js';
import { stepName } from './checkStory.js';
import { tellCond, whenStarts } from './tell.js';

export const roleOf = (p, id) => beings(p).find((o) => o.id === id) || null;
const where = (p, o) => o && { id: o.id, name: label(o), real: spot(o, p.venue).real };
const gives = (p, x) => x.effects.filter((e) => e.kind === 'give').map((e) => find(p, 'items', e.ref)).filter(Boolean).map(label);
const only = (p, needs) => needs.map((c) => tellCond(p, c)).join(', ');
/** Zadanie należy do postaci, gdy dzieje się tam, gdzie ona mieszka. */
const AT_HOME = ['task', 'riddle', 'choice'];

function takesPart(p, o, s) {
  if (s.kind === 'talk') return s.ref === o.id;
  if (s.kind === 'meet') return find(p, 'boards', s.ref)?.enemy === o.id;
  if (s.kind === 'finale') return s.suspects.some((x) => x.who === o.id);
  return AT_HOME.includes(s.kind) && !!s.place && !!find(p, 'places', s.place)?.who.includes(o.id);
}

/** Wszystko, czego potrzebuje jedna osoba, żeby zagrać postać. Nic o tajemnicach pozostałych. */
export function roleCard(p, id) {
  const o = roleOf(p, id); if (!o) return null;
  const scenes = p.quests.flatMap((q) => q.steps.map((s, i) => takesPart(p, o, s) && {
    id: s.id, kind: s.kind, quest: label(q), name: stepName(p, s), cue: i ? `Po scenie „${stepName(p, q.steps[i - 1])}”.` : whenStarts(p, q),
    place: where(p, find(p, 'places', s.place || (s.kind === 'meet' && find(p, 'boards', s.ref)?.place))), read: s.kind === 'finale' ? '' : s.read, tip: s.kind === 'finale' ? '' : s.secret,
  }).filter(Boolean));
  const nodes = [...(o.talk || [])].filter((n) => n.says.trim() || n.options.length).sort((a, b) => (!b.entry ? 0 : 1) - (!a.entry ? 0 : 1) || (a.needs.length > 0) - (b.needs.length > 0));
  const no = new Map(nodes.map((n, i) => [n.id, i + 1]));
  const talk = nodes.map((n) => ({
    id: n.id, no: no.get(n.id), says: n.says, when: n.needs.length ? `Gdy: ${only(p, n.needs)}.` : n.entry ? 'Na początku rozmowy.' : 'W dalszej rozmowie.',
    options: n.options.map((r) => ({ id: r.id, kids: r.text, answer: r.reaction, gives: gives(p, r), when: only(p, r.needs), then: r.next && r.next !== n.id ? no.get(r.next) || 0 : 0 })),
  }));
  const trials = p.quests.flatMap((q) => q.steps.filter((s) => s.kind === 'finale').flatMap((s) => s.suspects.filter((x) => x.who === id).map((x) => ({
    id: x.id, opens: x.opens, excuse: x.excuse, accused: x.accused, answers: x.answers.filter((a) => a.text.trim()).map((a) => ({ id: a.id, clue: label(find(p, 'items', a.clue)), text: a.text, right: a.right })),
  }))));
  const boards = p.boards.filter((b) => b.enemy === id);
  const foe = boards.length ? { intents: o.intents, paths: o.paths, repeat: o.repeatLine, happyEnd: o.happyEnd, likes: o.weakTo.map((x) => find(p, 'items', x)).filter(Boolean).map(label), phases: boards.flatMap((b) => b.phases).filter((x) => x.says) } : null;
  return {
    o, scenes, talk, trials, foe,
    homes: p.places.filter((x) => x.who.includes(id)).map((x) => where(p, x)),
    walk: p.routes.filter((r) => r.who === id && r.stops.length > 1).flatMap((r) => r.stops.map((s) => ({ id: s.id, says: s.says, ...where(p, find(p, 'places', s.place)), stop: s.id }))),
  };
}
