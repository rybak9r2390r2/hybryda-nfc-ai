import { useState } from 'preact/hooks';
import { createPortal } from 'preact/compat';
import { Icon } from '../ui/icons.jsx';

/** Opowieść do poprawienia i wydrukowania, z miejscem na rysunki dzieci. */
export function Chronicle({ story }) {
  const [title, setTitle] = useState(story.title), [text, setText] = useState(story.text);
  const parts = text.split(/\n{2,}/).filter((x) => x.trim());
  return <div class="stack"><h2>Opowieść na dobranoc</h2><p class="hint">Popraw, co chcesz. Na wydruku będzie też miejsce na rysunki.</p><input type="text" aria-label="Tytuł opowieści" value={title} onInput={(e) => setTitle(e.target.value)} /><textarea rows={12} aria-label="Treść opowieści" value={text} onInput={(e) => setText(e.target.value)} />
    <button type="button" class="primary" onClick={() => window.print()}><Icon k="print" />Drukuj</button>
    {createPortal(<div class="sheets onlyprint"><section class="sheet story"><h1>{title}</h1>{parts.map((x, i) => <div key={i}><p>{x}</p>{i % 3 === 1 && <div class="draw">Tu narysuj, co się wtedy działo</div>}</div>)}<div class="draw">A tu całą drużynę</div></section></div>, document.body)}</div>;
}
