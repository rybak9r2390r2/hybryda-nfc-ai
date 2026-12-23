// „Pokaż dzieciom”: tylko obrazek i nazwa. Wraca dopiero po przytrzymaniu, żeby nikt nie zajrzał do sekretów przypadkiem.
import { useEffect, useRef, useState } from 'preact/hooks';
import { project } from '../state/store.js';
import { Avatar } from '../ui/fields.jsx';
import { landMap } from '../print/landMap.js';

const HOLD = 900;
export function Kids({ show, onClose }) {
  const ref = useRef(), timer = useRef(), [holding, setHolding] = useState(false);
  useEffect(() => { ref.current.focus(); return () => clearTimeout(timer.current); }, []);
  const down = () => { if (timer.current) return; setHolding(true); timer.current = setTimeout(onClose, HOLD); };
  const up = () => { clearTimeout(timer.current); timer.current = null; setHolding(false); };
  const image = show.image && project.value.assets[show.image];
  return <div class="kids" role="dialog" aria-label={show.title}>
    {show.map ? <div class="kidsmap" dangerouslySetInnerHTML={{ __html: landMap(project.value, show.map, { seen: show.seen }) }} /> : image ? <img src={image.data} alt="" /> : show.o && <Avatar o={show.o} size={300} />}
    <h2>{show.title}</h2>{show.text && <p>{show.text}</p>}
    <button ref={ref} type="button" class={holding ? 'holding' : ''} onPointerDown={down} onPointerUp={up} onPointerLeave={up} onPointerCancel={up} onContextMenu={(e) => e.preventDefault()} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); down(); } }} onKeyUp={up}>Przytrzymaj, aby wrócić</button></div>;
}
