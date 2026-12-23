import { useMemo } from 'preact/hooks';
import { project } from '../state/store.js';
import { check } from '../model/check.js';
import { show } from '../state/ui.js';
import { Icon } from './icons.jsx';
const LEVELS = { stop: ['warn', 'Trzeba poprawić', 'Bez tego zabawa się zatrzyma albo będzie niebezpieczna.'], warn: ['eye', 'Warto poprawić', 'Da się grać, ale coś może nie zadziałać tak, jak chcesz.'], tip: ['bulb', 'Pomysły', 'Drobiazgi, które ułatwią Ci prowadzenie.'] };
export function Check() {
  const p = project.value, all = useMemo(() => check(p, { runs: true }), [p]), r = all.runs;
  const ends = p.quests.flatMap((q) => q.steps.filter((s) => s.kind === 'end'));
  return <div class="scroll"><div class="stack wide checkpage"><h2>Sprawdzenie przygody</h2>{r && <p class="fact">{r.full ? <><b>{r.stuck ? 'Jest droga, na której przygoda utknie' : 'Przeszedłem wszystkie drogi'}</b>{ends.length > 0 && `Osiągalne zakończenia: ${r.endings.size} z ${ends.length}.`}</> : <><b>Sprawdziłem część dróg</b>Przygoda jest tak rozgałęziona, że wszystkich nie da się szybko przejść.</>}</p>}{!all.length && <p class="good"><Icon k="check" />Nie ma nic do poprawienia.</p>}
    {Object.entries(LEVELS).map(([k, [icon, name, why]]) => { const l = all.filter((x) => x.level === k); return l.length > 0 && <section key={k} class={`checks ${k}`}><h3><Icon k={icon} />{name} <small>{l.length}</small></h3><p class="hint">{why}</p>{l.map((x) => <button key={x.text + x.step} type="button" class="line" disabled={!x.id} onClick={() => show(x.coll, x.id, x.step)}><span>{x.text}</span></button>)}</section>; })}</div></div>;
}
