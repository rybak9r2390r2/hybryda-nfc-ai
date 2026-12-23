// Próba na komputerze: telefon prowadzącego i obok podgląd tego, co pamięta świat.
import { useEffect } from 'preact/hooks';
import { project } from '../state/store.js';
import { show } from '../state/ui.js';
import { trial, trialHeroes, freshHeroes, send, startTrial, stepBack, canStepBack, endTrial } from '../state/trial.js';
import { stepName } from '../model/checkStory.js';
import { stepNow, hero } from '../engine/play.js';
import { find } from '../model/edit.js';
import { PATHS, label } from '../model/schema.js';
import { Phone } from './Phone.jsx';
import { Icon } from '../ui/icons.jsx';

export function Trial() {
  const p = project.value, play = trial.value;
  useEffect(() => { if (!trial.peek()) startTrial(); }, []);
  if (!play) return null;
  const setHeroes = (list) => { trialHeroes.value = list; send({ type: 'heroes', heroes: list }); };
  return <div class="trial"><div class="device"><Phone p={p} play={play} act={send} back={canStepBack.value ? stepBack : null} /></div>
    <aside class="stack side"><h2>Próba</h2><p class="hint">Tak wygląda telefon prowadzącego. Próba nie zmienia przygody, a poprawki w kreatorze widać tu od razu.</p>
      <div class="row"><button type="button" onClick={() => { endTrial(); startTrial(); }}><Icon k="undo" />Od początku</button></div>
      <h3>Drużyna</h3>{play.heroes.map((h) => <div class="row nowrap" key={h.id}><input type="text" aria-label="Imię dziecka" value={h.name} onInput={(e) => setHeroes(play.heroes.map((x) => (x.id === h.id ? { ...x, name: e.target.value } : x)))} /><select aria-label="Dar" value={h.gift} onChange={(e) => setHeroes(play.heroes.map((x) => (x.id === h.id ? { ...x, gift: e.target.value } : x)))}>{Object.entries(PATHS).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}</select>{play.heroes.length > 1 && <button type="button" aria-label={`Usuń: ${h.name}`} onClick={() => setHeroes(play.heroes.filter((x) => x.id !== h.id))}><Icon k="x" /></button>}</div>)}
      {play.heroes.length < 8 && <div><button type="button" class="small" onClick={() => setHeroes([...play.heroes, hero({ ...freshHeroes(play.heroes.length + 1).at(-1), id: hero().id })])}><Icon k="plus" size={16} />Dziecko</button></div>}
      <h3>Misje</h3>{p.quests.map((q) => { const s = play.quests[q.id], now = stepNow(p, play, q.id); return <div key={q.id} class="field"><span class="lab">{label(q)}</span><select aria-label={`Krok misji ${label(q)}`} value={now?.id || ''} onChange={(e) => e.target.value && send({ type: 'jump', quest: q.id, step: e.target.value })}><option value="">{s?.state === 'done' ? 'Skończona' : 'Jeszcze nie zaczęta'}</option>{q.steps.map((x, i) => <option key={x.id} value={x.id}>{i + 1}. {stepName(p, x)}</option>)}</select>{now && <div><button type="button" class="small" onClick={() => show('quests', q.id, now.id)}>Popraw ten krok</button></div>}</div>; })}
      {p.vars.length > 0 && <><h3>Co pamięta świat</h3><ul class="facts">{p.vars.map((v) => <li key={v.id} class={play.vars[v.id] ? 'yes' : ''}>{v.kind === 'number' ? <b>{play.vars[v.id] || 0}</b> : <Icon k={play.vars[v.id] ? 'check' : 'minus'} size={16} />}{v.name}</li>)}</ul></>}
      {Object.keys(play.trust).length > 0 && <><h3>Zaufanie</h3><ul class="facts">{Object.entries(play.trust).map(([id, n]) => <li key={id}><b>{n}</b>{label(find(p, 'chars', id))}</li>)}</ul></>}</aside></div>;
}
