// Plansza spotkania. Ta sama w edytorze, w próbie i w grze.
import { project } from '../state/store.js';
import { find } from '../model/edit.js';
import { TILES } from '../model/schema.js';
import { Avatar } from './fields.jsx';
import { Icon } from './icons.jsx';

export function Board({ b, team = b.team, foe = b.foe, onCell, spent, selected }) {
  const e = find(project.value, 'enemies', b.enemy), at = ([x, y], i, j) => x === i && y === j, cells = [];
  for (let y = 0; y < b.rows; y++) for (let x = 0; x < b.cols; x++) {
    const tile = b.cells[`${x},${y}`], o = b.props.find((q) => at(q.pos, x, y)), t = at(team, x, y), f = at(foe, x, y);
    const names = [t && 'drużyna', f && (e?.name || 'przeciwnik'), o?.name, tile && TILES[tile].toLowerCase()].filter(Boolean).join(', ');
    cells.push(<button key={`${x},${y}`} type="button" class={`cell ${tile || ''}${o && selected === o.id ? ' picked' : ''}`} data-cell={`${x},${y}`} aria-label={`Pole ${x + 1}, ${y + 1}${names ? `: ${names}` : ''}`} onClick={() => onCell(x, y, o)}>
      {o && <span class={`thing${spent?.[o.id] === 0 ? ' spent' : ''}`}><Icon k={o.icon} size={22} /></span>}{f && <span class="token foe">{e ? <Avatar o={e} size={40} /> : <Icon k="foe" />}</span>}{t && <span class="token team"><Icon k="paw" size={24} /></span>}</button>);
  }
  return <div class="board" style={{ '--cols': b.cols }}>{cells}</div>;
}
