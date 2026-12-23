import { END, node, reply } from '../model/schema.js';
import { removeLinked, moveIn } from '../model/edit.js';
import { Text, Toggle, Label, Section, edit, set } from './fields.jsx';
import { Conds, Effects } from './Rules.jsx';
import { Icon } from './icons.jsx';

const short = (n, i) => `${i + 1}. ${n.says.trim().slice(0, 42) || 'pusta wypowiedź'}`;
/** Rozgałęziona rozmowa: wypowiedzi postaci i to, co mogą odpowiedzieć dzieci. */
export function TalkEditor({ o }) {
  const t = { coll: 'chars', o }, upd = (fn) => edit('chars', o.id, (d) => fn(d.talk));
  const grow = (i, n) => { const x = node(); upd((l) => { l.splice(i + 1, 0, x); l[i].options[n].next = x.id; }); };
  return <div class="stack"><p class="hint">Zaczyna pierwsza wypowiedź oznaczona jako początek, której warunki są spełnione. Bez rozmowy postać mówi tylko powitanie. Reakcję usłyszą dzieci od razu po swojej odpowiedzi.</p>
    {o.talk.map((n, i) => { const k = `talk.${i}`; return <article key={n.id} class={`talknode${n.entry ? ' entry' : ''}`}>
      <div class="row between"><b>Wypowiedź {i + 1}</b><div class="row"><button type="button" class="small" aria-label="Wyżej" disabled={!i} onClick={() => upd((l) => moveIn(l, i, -1))}><Icon k="up" size={16} /></button><button type="button" class="small" aria-label="Usuń wypowiedź" onClick={() => upd((l) => removeLinked(l, n.id))}><Icon k="trash" size={16} /></button></div></div>
      <Text {...t} k={`${k}.says`} label="Mówi" area rows={2} />
      <Toggle {...t} k={`${k}.entry`} label="Może zacząć rozmowę" />
      {(n.entry || n.needs.length > 0) && <Conds {...t} k={`${k}.needs`} title="Mówi to" />}
      <div class="field"><span class="lab">Dzieci mogą powiedzieć</span>{n.options.map((r, m) => { const f = `${k}.options.${m}`; return <fieldset key={r.id} class="option"><div class="row nowrap"><input type="text" aria-label={`Odpowiedź dzieci ${m + 1}`} value={r.text} onInput={(e) => set('chars', o.id, `${f}.text`, e.target.value)} /><button type="button" aria-label="Usuń odpowiedź" onClick={() => upd((l) => { l[i].options.splice(m, 1); })}><Icon k="x" /></button></div>
        <Text {...t} k={`${f}.reaction`} label="Reakcja" placeholder="Co postać odpowie właśnie na to?" />
        <div class="row nowrap bottom"><Label label="Potem"><select value={r.next} onChange={(e) => set('chars', o.id, `${f}.next`, e.target.value, false)}><option value="">Koniec rozmowy</option>{o.talk.map((x, j) => <option key={x.id} value={x.id}>{x === n ? 'Wraca do tych samych pytań' : short(x, j)}</option>)}</select></Label>{(!r.next || r.next === END) && <button type="button" onClick={() => grow(i, m)}><Icon k="plus" />Dopisz ciąg dalszy</button>}</div>
        <Section title="Warunki i skutki" open={r.needs.length + r.effects.length > 0} count={r.needs.length + r.effects.length}><Conds {...t} k={`${f}.needs`} title="Widoczna" /><Effects {...t} k={`${f}.effects`} title="Po wybraniu" /></Section></fieldset>; })}
        <div><button type="button" class="small" onClick={() => upd((l) => { l[i].options.push(reply()); })}><Icon k="plus" size={16} />Odpowiedź dzieci</button></div></div></article>; })}
    <div><button type="button" onClick={() => upd((l) => { l.push(node({ entry: !l.length, says: l.length ? '' : o.greeting, options: [reply()] })); })}><Icon k="plus" />{o.talk.length ? 'Nowa wypowiedź' : 'Ułóż rozmowę'}</button></div></div>;
}
