import { signal } from '@preact/signals';
import { useEffect, useState } from 'preact/hooks';
import * as db from '../state/db.js';
import { LIBRARY } from '../data/library.js';
import { project } from '../state/store.js';
import { create, dialog, say } from '../state/ui.js';
import { addAsset } from '../model/edit.js';
import { change } from '../state/store.js';
import { COLL, uid } from '../model/schema.js';
import { faceSvg } from './face.js';
import { Icon } from './icons.jsx';

const own = signal([]);
const load = async () => { own.value = await db.all('library'); };

export async function saveToLibrary(coll, o) {
  const copy = JSON.parse(JSON.stringify(o)); delete copy.id; delete copy.weakTo;
  await db.put('library', { id: uid(), coll, obj: copy, image: project.value.assets[o.image] || null });
  say(`„${o.name}” jest w Twojej bibliotece. Dodasz ją do każdej przygody.`);
}
export function Library({ coll }) {
  const [q, setQ] = useState('');
  useEffect(() => { load(); }, []);
  const fits = (o) => o.name.toLowerCase().includes(q.trim().toLowerCase());
  const take = (obj, image) => {
    const init = structuredClone(obj);
    if (init.image) init.image = image ? change((d) => addAsset(d, image.name, image.data)) : '';
    dialog.value = null; create(coll, init);
  };
  const Card = ({ o, image, onDelete }) => <div class="libcard"><button type="button" onClick={() => take(o, image)}>{image ? <img src={image.data} width="58" height="58" alt="" /> : o.look ? <span dangerouslySetInnerHTML={{ __html: faceSvg(o.look, 58) }} /> : <Icon k={o.icon} size={40} />}<span><b>{o.name}</b><small>{o.want || o.desc}</small></span></button>{onDelete && <button type="button" class="corner" aria-label={`Usuń z biblioteki: ${o.name}`} onClick={onDelete}><Icon k="x" size={16} /></button>}</div>;
  const mine = own.value.filter((x) => x.coll === coll && fits(x.obj)), ready = LIBRARY[coll].filter(fits);
  return <div class="stack"><h2>Biblioteka: {COLL[coll].many.toLowerCase()}</h2><input type="search" aria-label="Szukaj w bibliotece" placeholder="Szukaj" value={q} onInput={(e) => setQ(e.target.value)} />
    {mine.length > 0 && <><h3>Moje</h3><div class="libgrid">{mine.map((x) => <Card key={x.id} o={x.obj} image={x.image} onDelete={async () => { await db.del('library', x.id); load(); }} />)}</div></>}
    <h3>Z Doliny Iskierki</h3><div class="libgrid">{ready.map((o) => <Card key={o.name} o={o} />)}</div>{!mine.length && !ready.length && <p class="hint">Nic nie pasuje do „{q}”.</p>}</div>;
}
