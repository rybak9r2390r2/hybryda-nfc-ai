// Wielkie zebranie: co mówi każdy podejrzany na każdy trop. Odpowiedź „yes” zdradza jego tajemnicę.
import { step, suspect, answer } from '../model/schema.js';

export function finale(ring, it, { nela, owl, stone, goblin }) {
  const S = (c, o, no, yes) => suspect({ who: c.id, ...o, answers: [...Object.entries(no).map(([k, text]) => answer({ clue: it[k].id, text })), ...Object.entries(yes).map(([k, text]) => answer({ clue: it[k].id, text, right: true }))] });
  return step({
    kind: 'finale', name: 'Wielkie Zebranie', place: ring.id,
    read: 'Złodziej jest wśród nas! Detektywi, wybierzcie, kogo pytacie, i pokażcie mu trop.',
    secret: 'Dzieci prowadzą zebranie, a Ty odgrywasz podejrzanych. Każdy coś ukrywa, ale skarpetki zabrał tylko jeden.',
    hints: ['Złodziej umie latać.', 'Kto z nich mówi „hu, hu”?', 'Kto bez okularów widzi wszystko puchate?'],
    suspects: [
      S(nela, { opens: 'Ja? Przecież to ja Was wezwałam! I wcale nie ściskam torby.', excuse: 'Miau? Nic o tym nie wiem!', accused: 'Ja nie umiem latać! Umiem tylko spadać na cztery łapy. Szukajcie dalej!' }, {
        steps: 'Moje ślady to łapki. Małe, okrągłe i bardzo eleganckie.', bridge: 'Przez most? Nie! Ja boję się wody. Brrr.', hoot: 'Ja robię „miau”, a nie „hu, hu”. Posłuchajcie: miau!', feather: 'Piórko? Oj… Koty czasem gonią ptaki. Ale tego nie goniłam!', glasses: 'Ładne, ale za duże na mój nosek.', stripes: 'Paski? Moje skarpetki są w kropki. I obie są prawe!', nobody: 'Kamyka nie było na moście? A to ciekawe! Jego zapytajcie.',
      }, { yarn: 'No dobrze, powiem! Z tej wełny robię szalik. Dla Kamyka, na urodziny. To miała być niespodzianka!' }),
      S(stone, { opens: 'Stałem. Na moście. Całą. Noc. Chyba.', excuse: '… … Nie. Moje.', accused: 'Jestem. Kamieniem. Kamienie. Nie. Latają. Raz. Próbowałem.' }, {
        steps: 'Za małe. Ja. Zostawiam. Dziury.', bridge: 'Tak. Mówiłem. Nikt. Nie szedł. … Tak myślę.', feather: 'Mokra. Skarpetka. To ona. Chlupotała.', yarn: 'Miękkie. Lubię. Miękkie.', glasses: 'Kamienie. Widzą. Dobrze.', stripes: 'Niebo. Jest. Wysoko. Ja. Patrzę. W dół.',
      }, { nobody: 'Nikt. Nie pytał. O hasło. Bo. Mnie. Nie było. Poszedłem. Tańczyć! Wstydziłem się. Powiedzieć.', hoot: '„Hu, hu?” Nie słyszałem. Bo. Mnie. Tam. Nie było. Poszedłem. Tańczyć! Wstydziłem się. Powiedzieć.' }),
      S(goblin, { opens: 'To nie ja! Apsik! Zawsze wszyscy myślą, że to ja!', excuse: 'Nie wiem! Mam katar!', accused: 'Znowu ja?! Apsik! Ja spałem! Zapytajcie moją poduszkę!' }, {
        bridge: 'Nie chodzę przez most. Kamyk zawsze pyta o hasło, a ja zapominam.', steps: 'Nie moje! Moje stopy są większe i pachną serem.', yarn: 'Ciepłe! Mogę owinąć nos?', glasses: 'Patrzcie, jestem mądry! Hu, hu! …Apsik!', stripes: 'Paski z nieba? Jeden spadł mi prosto na nos! Apsik!', nobody: 'Nikt nie pilnował? Szkoda, że nie wiedziałem! Poszedłbym na spacer.',
      }, { hoot: 'Tak! To właśnie słyszałem! I wtedy spadła mi z nieba skarpetka. Chciałem ją oddać, ale tak ładnie grzeje w nos… Przepraszam!', feather: 'Ta też spadła z nieba? Tak jak moja! Chciałem ją oddać, ale tak ładnie grzeje w nos… Przepraszam!' }),
      S(owl, { guilty: true, opens: 'Hu, hu! Witam szanowne drzewa! W jakiej sprawie się zebraliśmy?', excuse: 'Fascynujące! A co to jest?', accused: 'Ja? Ja tylko ratowałem pisklęta! Marzły w nocy na sznurku, więc zaniosłem je do ciepłej dziupli. To jest Edward, a to Pani Prążek.' }, {
        steps: 'Ładny krok. Zupełnie jak mój! A potem pewnie odleciał. Ja bym odleciał.', bridge: 'Most? Po co komu most, kiedy jest niebo?', hoot: 'Kto mnie przedrzeźnia? Tak przecież mówię tylko… ojej.', yarn: 'O, jakie okrągłe pisklę!', stripes: 'Hu! Pięknie powiewały na wietrze. Znaczy… kto powiewał?', nobody: 'Nie zauważyłem. Z góry most jest taki malutki.',
      }, { feather: 'Moje piórko! Zgubiłem je, gdy niosłem do dziupli zmarznięte maluchy.', glasses: 'Moje okulary! Zgubiłem je w nocy, gdy ratowałem maluchy ze sznurka.' }),
    ],
  });
}
