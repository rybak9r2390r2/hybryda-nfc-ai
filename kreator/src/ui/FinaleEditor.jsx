import { project, change } from '../state/store.js';
import { find, beings } from '../model/edit.js';
import { suspect, answer, label } from '../model/schema.js';
import { clues } from '../model/tell.js';
import { Text, Toggle, Label, Section, Avatar, edit, set } from './fields.jsx';
import { Icon } from './icons.jsx';

export const freshSuspects = (p) => beings(p).filter((o) => o.role !== 'companion').slice(0, 6).map((o) => suspect({ who: o.id }));

/** Podejrzani i ich odpowiedzi na każdy trop. */
export function FinaleEditor({ q, s, f }) {
  const p = project.value, t = { coll: 'quests', o: q }, all = clues(p), who = (x) => beings(p).find((o) => o.id === x.who);
  const upd = (fn) => edit('quests', q.id, (d) => fn(d.steps.find((x) => x.id === s.id).suspects));
  // Odpowiedź na trop powstaje dopiero, gdy ktoś coś wpisze.
  const say = (x, clue, k, v) => change((d) => { const y = find(d, 'quests', q.id).steps.find((z) => z.id === s.id).suspects.find((z) => z.id === x.id); let a = y.answers.find((z) => z.clue === clue); if (!a) { a = answer({ clue }); y.answers.push(a); } a[k] = v; }, k === 'text' ? `${x.id}:${clue}` : null);
  return <div class="field"><span class="lab">Podejrzani</span><p class="hint">Każdy może coś ukrywać, ale winny jest jeden. Dzieci pokazują trop, a Ty czytasz odpowiedź tej postaci.</p>
    {!all.length && <p class="bad">Nie ma jeszcze tropów. W zakładce Rzeczy dodaj przedmiot i wybierz rodzaj „Trop”.</p>}
    {s.suspects.map((x, n) => { const k = `${f}.suspects.${n}`, o = who(x), done = all.filter((c) => x.answers.find((a) => a.clue === c.id)?.text.trim()).length; return <fieldset key={x.id} class={`option${x.guilty ? ' right' : ''}`}>
      <div class="row nowrap bottom">{o && <Avatar o={o} size={52} />}<Label label={`Podejrzany ${n + 1}`}><select value={x.who} onChange={(e) => set('quests', q.id, `${k}.who`, e.target.value, false)}><option value="">Wybierz…</option>{beings(p).map((c) => <option key={c.id} value={c.id}>{label(c)}</option>)}</select></Label><button type="button" aria-label="Usuń podejrzanego" onClick={() => upd((l) => { l.splice(n, 1); })}><Icon k="trash" size={18} /></button></div>
      <Toggle {...t} k={`${k}.guilty`} label="To winny" />
      <Text {...t} k={`${k}.opens`} label="Co mówi na początku" area rows={2} />
      <Text {...t} k={`${k}.accused`} label={x.guilty ? 'Gdy dzieci wskażą winnego: wyjaśnienie' : 'Gdy dzieci się pomylą: zabawne alibi'} area rows={2} />
      <Section title="Odpowiedzi na tropy" count={`${done} z ${all.length}`}>{all.map((c) => { const a = x.answers.find((y) => y.clue === c.id); return <div key={c.id} class="field"><Label label={`Trop: ${label(c)}`}><textarea rows={2} value={a?.text || ''} onInput={(e) => say(x, c.id, 'text', e.target.value)} /></Label><label class="toggle"><input type="checkbox" checked={!!a?.right} onChange={(e) => say(x, c.id, 'right', e.target.checked)} /><span>Po tym zdradza swoją tajemnicę</span></label></div>; })}
        <Text {...t} k={`${k}.excuse`} label="Wykręt, gdy nic nie wpisano" /></Section></fieldset>; })}
    <div><button type="button" class="small" onClick={() => upd((l) => { l.push(suspect()); })}><Icon k="plus" size={16} />Podejrzany</button></div></div>;
}
