import { project } from '../state/store.js';
import { check } from '../model/check.js';
import { show } from '../state/ui.js';
import { Icon } from './icons.jsx';
const LEVELS = { stop: ['warn', 'Trzeba poprawić', 'Bez tego zabawa się zatrzyma albo będzie niebezpieczna.'], warn: ['eye', 'Warto poprawić', 'Da się grać, ale coś może nie zadziałać tak, jak chcesz.'], tip: ['bulb', 'Pomysły', 'Drobiazgi, które ułatwią Ci prowadzenie.'] };
export function Check() {
  const all = check(project.value);
  return <div class="scroll"><div class="stack wide checkpage"><h2>Sprawdzenie przygody</h2>{!all.length && <p class="good"><Icon k="check" />Wszystko gotowe. Miłej zabawy!</p>}
    {Object.entries(LEVELS).map(([k, [icon, name, why]]) => { const l = all.filter((x) => x.level === k); return l.length > 0 && <section key={k} class={`checks ${k}`}><h3><Icon k={icon} />{name} <small>{l.length}</small></h3><p class="hint">{why}</p>{l.map((x) => <button key={x.text} type="button" class="line" disabled={!x.id} onClick={() => show(x.coll, x.id)}><span>{x.text}</span></button>)}</section>; })}</div></div>;
}
