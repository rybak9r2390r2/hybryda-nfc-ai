// Opowieść na dobranoc z tego, co naprawdę się wydarzyło. Zdania nie zakładają płci bohaterów.
import { find } from '../model/edit.js';
import { label } from '../model/schema.js';

const WAY = { heart: 'Było w nim dużo serca.', trick: 'Bardzo sprytny.', brave: 'I bardzo odważny.' };
export const names = (list) => (list.length < 2 ? list[0] || 'Drużyna' : `${list.slice(0, -1).join(', ')} i ${list.at(-1)}`);

export function chronicle(p, play) {
  const out = [], para = [], put = (s) => s && para.push(s), cut = () => { if (para.length) out.push(para.splice(0).join(' ')); };
  const day = new Date(play.started).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' });
  put(`Był ${day}. Na wyprawę ruszają: ${names(play.heroes.map((h) => h.name))}.`); put(p.summary); cut();
  let best = '';
  for (const l of play.log) {
    if (l.place) { cut(); put(`Na mapie czekało miejsce „${l.place}”. Dotarli tam wszyscy.`); }
    else if (l.who) put(`Czekała tam ciekawa rozmowa. Imię rozmówcy: ${l.who}.`);
    else if (l.walks) { if (l.said) put(`Tymczasem ${l.walks} idzie dalej. Następny przystanek: ${l.to}. ${l.said}`); }
    else if (l.answer) put(`Ktoś odpowiedział: „${l.answer}”. ${l.scene}`);
    else if (l.choice) put(`${l.riddle ? 'W końcu padła dobra odpowiedź' : 'Trzeba było wybrać. Decyzja brzmiała'}: „${l.choice}”. ${l.scene || ''}`);
    else if (l.task) put(`Potem przyszła pora na zadanie „${l.task}”. Udało się!`);
    else if (l.clue) put(`W notesie detektywów pojawił się nowy trop: ${l.got}.`);
    else if (l.got) put(`Do plecaka trafiło coś nowego: ${l.got}.`);
    else if (l.made) put(`Z kilku znalezionych rzeczy powstało coś zupełnie nowego: ${l.made}.`);
    else if (l.confess) put(`Swoją tajemnicę zdradza ${l.confess}: „${l.said}”`);
    else if (l.culprit) { cut(); put(`Zagadka rozwiązana! To ${l.culprit}. „${l.said}”`); }
    else if (l.kind === 'meet') { cut(); put(`I wtedy zrobiło się groźnie. ${l.text}`); }
    else if (l.best && l.hero && best !== l.hero + l.way) { best = l.hero + l.way; put(`Najlepszy pomysł ma ${l.hero}. ${WAY[l.way]}`); }
    else if (l.ending) { put(l.ending); cut(); }
  }
  cut();
  const end = play.over && find(p, 'quests', play.over.quest)?.steps.find((s) => s.id === play.over.ending);
  if (end?.read) out.push(end.read);
  if (play.over) out.push('Tak skończyła się ta przygoda. Następna już gdzieś czeka.');
  return { title: end ? label(end) : label(p), text: out.join('\n\n').replace(/ +/g, ' ').replace(/ (?=\n|$)/g, '') };
}
