import { useEffect, useRef, useState } from 'preact/hooks';
import { projects, refresh, addProject, openProject, deleteProject } from '../state/projects.js';
import { openGame } from '../state/game.js';
import { say, reset } from '../state/ui.js';
import { newProject, uid } from '../model/schema.js';
import { parseProject } from '../model/normalize.js';
import { sampleProject } from '../data/sample.js';
import { faceSvg } from './face.js';
import { Icon } from './icons.jsx';

export const when = (t) => new Date(t).toLocaleString('pl-PL', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
export async function importFile(file) {
  try {
    const { project: p, fixes } = parseProject(await file.text());
    // Wczytany plik jest zawsze osobną kopią i nigdy nie nadpisuje istniejącej przygody.
    await addProject({ ...p, id: uid(), updated: Date.now() }); reset();
    say(fixes.length ? `Wczytano. Naprawiono ${fixes.length} uszkodzonych fragmentów.` : 'Wczytano przygodę.');
  } catch (e) { console.warn(e); say(e.message || 'Nie udało się wczytać pliku.'); }
}
export function Start() {
  const file = useRef(), [ask, setAsk] = useState(null);
  const guard = async (fn) => { try { await fn(); } catch (e) { console.error(e); say(e.message || 'Nie udało się otworzyć przygody.'); } };
  useEffect(() => { guard(refresh); }, []);
  const start = (p) => guard(async () => { await addProject(p); reset(); });
  return <div class={`start${projects.value.length ? '' : ' first'}`}><section class="hero"><div class="cast" aria-hidden="true">{[['owl', '#5cb8e6', 'glasses'], ['cat', '#ff9f5a', 'beret'], ['goblin', '#62c98b', 'none'], ['blot', '#8f7bea', 'crown']].map(([shape, color, hat]) => <span key={shape} dangerouslySetInnerHTML={{ __html: faceSvg({ shape, color, hat }, 150) }} />)}</div>
    <h1>Kreator przygód</h1><p>Zaznacz miejsca na mapie, wpuść tam postacie i zabierz dzieci na wyprawę.</p><div class="row"><button type="button" class="primary big" onClick={() => start(newProject())}><Icon k="plus" />Nowa przygoda</button><button type="button" class="big" onClick={() => start(sampleProject())}><Icon k="star" />Otwórz przykład</button><button type="button" class="big" onClick={() => file.current.click()}><Icon k="upload" />Wczytaj z pliku</button><input ref={file} type="file" accept=".json,application/json" hidden onChange={(e) => { const f = e.target.files[0]; e.target.value = ''; if (f) importFile(f); }} /></div></section>
    {projects.value.length > 0 && <section class="projects"><h2>Twoje przygody</h2><div class="cards">{projects.value.map((p) => <article key={p.id}><button type="button" class="open" onClick={() => guard(async () => { await openProject(p.id); reset(); })}><b>{p.name}</b><span>Miejsca: {p.places}, postacie: {p.chars}, mapy: {p.maps}</span><small>{when(p.updated)}</small></button>{ask === p.id ? <div class="row"><span>Usunąć na zawsze?</span><button type="button" class="danger" onClick={() => deleteProject(p.id)}>Usuń</button><button type="button" onClick={() => setAsk(null)}>Zostaw</button></div> : <><div class="row"><button type="button" class="primary" aria-label={`Graj: ${p.name}`} onClick={() => guard(() => openGame(p.id))}><Icon k="play" />Graj</button></div><button type="button" class="corner" aria-label={`Usuń przygodę ${p.name}`} onClick={() => setAsk(p.id)}><Icon k="trash" size={18} /></button></>}</article>)}</div></section>}</div>;
}
