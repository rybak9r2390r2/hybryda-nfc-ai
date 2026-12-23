import { useEffect, useMemo } from 'preact/hooks';
import { project } from '../state/store.js';
import { openStep, show, dialog } from '../state/ui.js';
import { startTrial } from '../state/trial.js';
import { STEPS, COLL, END, step, option, label } from '../model/schema.js';
import { find, removeLinked, moveIn, add as addTo } from '../model/edit.js';
import { check } from '../model/check.js';
import { stepName } from '../model/checkStory.js';
import { Text, Toggle, Label, Section, edit, set } from './fields.jsx';
import { RefPick, Conds, Effects } from './Rules.jsx';
import { FinaleEditor, freshSuspects } from './FinaleEditor.jsx';
import { Icon } from './icons.jsx';

const Next = ({ q, k, value, label: name, first = 'Następny krok', not }) => <Label label={name}><select value={value} onChange={(e) => set('quests', q.id, k, e.target.value, false)}><option value="">{first}</option>{q.steps.map((s, i) => s.id !== not && <option key={s.id} value={s.id}>{i + 1}. {stepName(project.value, s)}</option>)}<option value={END}>Koniec misji</option></select></Label>;

export function QuestEditor({ o: q }) {
  const p = project.value, t = { coll: 'quests', o: q };
  const problems = useMemo(() => check(p).filter((x) => x.id === q.id && x.level !== 'tip'), [p, q.id]);
  const insert = (i, kind) => { const s = step({ kind, options: kind === 'riddle' ? [option({ good: true }), option()] : kind === 'choice' ? [option(), option()] : [], suspects: kind === 'finale' ? freshSuspects(p) : [] }); edit('quests', q.id, (d) => { d.steps.splice(i, 0, s); }); openStep.value = s.id; };
  return <><div class="grid2"><Text {...t} k="name" label="Nazwa misji" /><Label label="Kto ją zleca"><RefPick coll="chars" value={q.giver} empty="Nikt" onChange={(v) => set('quests', q.id, 'giver', v, false)} /></Label>
    <Toggle {...t} k="main" label="Główna misja" hint="Jej koniec kończy przygodę." /><Toggle {...t} k="auto" label="Zaczyna się sama" hint="Gdy spełnią się warunki, a bez warunków od razu." /></div>
    <Section title="Warunki rozpoczęcia" open={q.needs.length > 0} count={q.needs.length}><Conds {...t} k="needs" title="Misja rusza" /></Section>
    <div class="row between"><h3>Kroki <small>{q.steps.length}</small></h3><div class="row"><button type="button" class="small" onClick={() => { dialog.value = { kind: 'vars' }; }}>Co pamięta świat</button><button type="button" class="small primary" disabled={!q.steps.length} onClick={() => startTrial(q.id)}><Icon k="play" size={16} />Wypróbuj misję</button></div></div>
    <ol class="flow">{q.steps.map((s, i) => <li key={s.id}><StepCard q={q} s={s} i={i} bad={problems.filter((x) => x.step === s.id)} /><Add onPick={(k) => insert(i + 1, k)} /></li>)}</ol>
    {!q.steps.length && <Palette onPick={(k) => insert(0, k)} />}</>;
}
const Palette = ({ onPick }) => <div class="palette">{Object.entries(STEPS).map(([k, v]) => <button key={k} type="button" onClick={() => onPick(k)}><Icon k={v.icon} /><span><b>{v.name}</b><small>{v.does}</small></span></button>)}</div>;
function Add({ onPick }) {
  return <details class="adder"><summary aria-label="Dodaj krok w tym miejscu"><Icon k="plus" size={18} /><span>Dodaj krok</span></summary><Palette onPick={(k) => { document.activeElement.closest('details').open = false; onPick(k); }} /></details>;
}
/** Dokąd prowadzi krok, jeśli nie do następnego. */
function branches(q, s) {
  const name = (id) => { if (id === END) return 'koniec'; const i = q.steps.findIndex((x) => x.id === id); return i < 0 ? '' : `krok ${i + 1}`; };
  return [...s.options.filter((o) => o.next).map((o) => `${o.text || '…'} → ${name(o.next)}`), ...(s.next ? [`→ ${name(s.next)}`] : [])];
}
function StepCard({ q, s, i, bad }) {
  const p = project.value, on = openStep.value === s.id, K = STEPS[s.kind], way = branches(q, s);
  useEffect(() => { if (on) document.getElementById(`step-${s.id}`)?.scrollIntoView({ block: 'nearest' }); }, [on]);
  return <article class={`step ${s.kind}${on ? ' on' : ''}`} id={`step-${s.id}`}>
    <button type="button" class="head" aria-expanded={on} onClick={() => { openStep.value = on ? null : s.id; }}><b class="no">{i + 1}</b><Icon k={K.icon} /><span><b>{stepName(p, s)}</b><small>{K.name}{s.place && s.kind !== 'go' ? `, ${label(find(p, 'places', s.place))}` : ''}{s.needs.length ? ', z warunkiem' : ''}</small>{way.map((w) => <small key={w} class="way">{w}</small>)}</span>{bad.length > 0 && <span class="flag" title={bad.map((x) => x.text).join('\n')}><Icon k="warn" /></span>}</button>
    {on && <StepForm q={q} s={s} i={i} bad={bad} />}</article>;
}
const READ = { story: 'Przeczytaj dzieciom', go: 'Wskazówka, dokąd iść', talk: 'Zanim zacznie się rozmowa', find: 'Co widać i czego szukać', riddle: 'Treść zagadki', task: 'Zadanie dla drużyny', choice: 'O czym decydują', meet: 'Zanim zobaczą przeciwnika', make: 'Kłopot do rozwiązania (puste: tekst z przepisu)', finale: 'Otwarcie zebrania', end: 'Zakończenie do przeczytania' };

function StepForm({ q, s, i, bad }) {
  const t = { coll: 'quests', o: q }, f = `steps.${i}`, K = STEPS[s.kind], p = project.value;
  const pick = (k, v) => set('quests', q.id, `${f}.${k}`, v, false);
  const act = (fn) => edit('quests', q.id, (d) => fn(d.steps, d));
  const newBoard = () => { let id; edit('quests', q.id, (d, all) => { id = addTo(all, 'boards', { name: `Spotkanie ${all.boards.length + 1}`, place: s.place }); d.steps[i].ref = id; }); show('boards', id); };
  return <div class="body stack">{bad.map((x) => <p key={x.text} class="bad">{x.text.replace(/^.*?krok \d+: /, '')}</p>)}
    <div class="grid2"><Text {...t} k={`${f}.name`} label="Nazwa kroku" placeholder={stepName(p, { ...s, name: '' })} /><Label label={s.kind === 'go' ? 'Dokąd idą' : 'Gdzie'}><RefPick coll="places" value={s.place} empty={s.kind === 'go' ? 'Wybierz…' : 'Bez miejsca'} onChange={(v) => pick('place', v)} /></Label>
      {K.ref && <Label label={{ chars: 'Z kim rozmawiają', items: 'Czego szukają', boards: 'Które spotkanie', recipes: 'Który przepis' }[K.ref]}><RefPick coll={K.ref} value={s.ref} onChange={(v) => pick('ref', v)} /></Label>}
      {K.ref && <div class="field end">{s.ref ? <div><button type="button" onClick={() => show(K.ref, s.ref)}>Otwórz: {COLL[K.ref].one.toLowerCase()}</button></div> : K.ref === 'boards' && <div><button type="button" onClick={newBoard}><Icon k="plus" />Utwórz spotkanie</button></div>}</div>}</div>
    <Text {...t} k={`${f}.read`} label={READ[s.kind]} area rows={4} />
    {s.kind === 'finale' && <FinaleEditor q={q} s={s} f={f} />}
    {(s.kind === 'riddle' || s.kind === 'choice') && <Options q={q} s={s} f={f} />}
    <div class="grid2"><Text {...t} k={`${f}.secret`} label={s.kind === 'riddle' ? 'Odpowiedź i uwagi dla Ciebie' : 'Tylko dla prowadzącego'} area rows={2} />{s.kind === 'task' ? <Text {...t} k={`${f}.calm`} label="Spokojna wersja" area rows={2} placeholder="Dla zmęczonych, nieśmiałych i w deszczu" /> : <Text {...t} k={`${f}.rumor`} label="Co powiedzą o tym inni" area rows={2} placeholder="Plotka, którą powtórzy następna postać" />}</div>
    {s.kind === 'task' && <Text {...t} k={`${f}.rumor`} label="Co powiedzą o tym inni" placeholder="Plotka, którą powtórzy następna postać" />}
    <Hints q={q} s={s} f={f} />
    {s.kind !== 'end' && <Next q={q} k={`${f}.next`} value={s.next} label="Potem" not={s.id} />}
    <Section title="Warunki i skutki" open={s.needs.length + s.effects.length > 0} count={s.needs.length + s.effects.length}><Conds {...t} k={`${f}.needs`} title="Ten krok pojawia się" /><p class="hint">Gdy warunek nie jest spełniony, misja przechodzi do następnego kroku na liście.</p><Effects {...t} k={`${f}.effects`} title="Po ukończeniu" /></Section>
    <div class="row actions"><button type="button" aria-label="Wyżej" disabled={!i} onClick={() => act((l) => moveIn(l, i, -1))}><Icon k="up" /></button><button type="button" aria-label="Niżej" disabled={i === q.steps.length - 1} onClick={() => act((l) => moveIn(l, i, 1))}><Icon k="down" /></button><button type="button" onClick={() => startTrial(q.id, s.id)}><Icon k="play" />Wypróbuj od tego kroku</button><button type="button" class="danger" onClick={() => act((l) => removeLinked(l, s.id))}><Icon k="trash" />Usuń krok</button></div></div>;
}
function Hints({ q, s, f }) {
  return <div class="field"><span class="lab">Podpowiedzi, od lekkiej do mocnej</span>{s.hints.map((h, n) => <div class="row nowrap" key={n}><input type="text" aria-label={`Podpowiedź ${n + 1}`} value={h} onInput={(e) => set('quests', q.id, `${f}.hints.${n}`, e.target.value)} /><button type="button" aria-label="Usuń podpowiedź" onClick={() => set('quests', q.id, `${f}.hints`, s.hints.filter((_, j) => j !== n), false)}><Icon k="x" /></button></div>)}{s.hints.length < 4 && <div><button type="button" class="small" onClick={() => set('quests', q.id, `${f}.hints`, [...s.hints, ''], false)}><Icon k="plus" size={16} />Podpowiedź</button></div>}</div>;
}
function Options({ q, s, f }) {
  const t = { coll: 'quests', o: q }, riddle = s.kind === 'riddle';
  const upd = (fn) => edit('quests', q.id, (d) => fn(d.steps.find((x) => x.id === s.id).options));
  return <div class="field"><span class="lab">{riddle ? 'Odpowiedzi' : 'Drogi do wyboru'}</span>{s.options.map((o, n) => { const k = `${f}.options.${n}`; return <fieldset key={o.id} class={`option${o.good ? ' right' : ''}`}>
    <div class="row nowrap bottom">{riddle && <button type="button" class="mark" aria-pressed={o.good} title={o.good ? 'Dobra odpowiedź' : 'Zła odpowiedź'} onClick={() => set('quests', q.id, `${k}.good`, !o.good, false)}><Icon k={o.good ? 'check' : 'x'} />{o.good ? 'Dobra' : 'Zła'}</button>}<input type="text" name={`option${n}`} aria-label={`Odpowiedź ${n + 1}`} placeholder={riddle ? 'Odpowiedź' : 'Co mogą zrobić'} value={o.text} onInput={(e) => set('quests', q.id, `${k}.text`, e.target.value)} /><button type="button" aria-label="Usuń odpowiedź" onClick={() => upd((l) => { l.splice(n, 1); })}><Icon k="trash" size={18} /></button></div>
    <Text {...t} k={`${k}.scene`} label="Co się wtedy dzieje" area rows={2} placeholder={riddle && !o.good ? 'Zabawna scenka zamiast słowa „źle”' : ''} />
    <Next q={q} k={`${k}.next`} value={o.next} not={s.id} label="Dokąd prowadzi" first={riddle && !o.good ? 'Próbują jeszcze raz' : 'Tam, gdzie cały krok'} />
    <Section title="Warunki i skutki" open={o.needs.length + o.effects.length > 0} count={o.needs.length + o.effects.length}><Conds {...t} k={`${k}.needs`} title="Widoczna" /><Effects {...t} k={`${k}.effects`} title="Po wybraniu" /></Section></fieldset>; })}
    <div><button type="button" class="small" onClick={() => upd((l) => { l.push(option()); })}><Icon k="plus" size={16} />{riddle ? 'Odpowiedź' : 'Droga'}</button></div></div>;
}
