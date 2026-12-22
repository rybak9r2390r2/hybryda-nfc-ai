# Hybryda NFC-AI: plan realizacji

Zasada: 100% Simulation-First. Brak zakupów i sprzętu, dopóki symulator nie działa idealnie.

## Wydanie wirtualne 2B.4

- H4–H5. Animowana Iskierka, pamięć, reakcje na grę. Podgląd tekstu w Pilocie MG z opcjonalną Ollamą. Model nie steruje grą. POST /api/story przygotowuje podgląd poza kolejką akcji. Tylko zatwierdzony tekst przechodzi przez gm_action/story_line.
- H10. Pierwszy podgląd napędu XY, próba odstępu podstawek, brama i skrzynia powiązane z grą.
- Narzędzie startowe czeka na device_hello i podaje adres, jeśli konsola nie odpowiedziała.
- Pozostaje test jakości głosu i tekstu z prawdziwym modelem, dalsza praca nad profilami, edytorem i mechaniką. Testy integracji modelu używają lokalnego serwera testowego.

## Wydanie wirtualne 2B.3

Stan bieżący ma pierwszeństwo przed historycznymi notatkami etapów poniżej.

- H0–H1. Chrome, testy rdzenia, bot i symulacja sieci. Poprawiono przerwanie gestu, odświeżenie, pauzę, czas ładowania i animację Ołtarza.
- H2–H3. Nowy widok, glify 12 kart, instrukcje trybów, Warsztat, obsługa klawiatury, animowane ładowanie i cztery symulowane czujniki. Brakuje m.in. Halla i symulacji usterek urządzeń.
- H4–H8 częściowo. Jeden lokalny profil, punkty kontrolne, widok run, funkcje Pilota, gotowe wypowiedzi, wybór zachowań w lesie. Pozostają profile graczy, podłączenie opcjonalnego modelu, pełna integracja MikroNauki i rozbudowa świata.
- H9 i H11 w pierwszej wersji. Podziemia 8 × 8 lub 10 × 10, A* do ruchu goblina po polach, kampania „Iskierka i pięć zaginionych run”. Brak obliczeń geometrii fizycznych podstawek.
- H10, H12, H13 w planie. Wirtualna mechanika, rekwizyty, edycja scenariuszy i końcowy odbiór. Bez zakupów.
- Weryfikacja 22 grudnia 2026. 99 testów pytest, 500 × 200 kroków bota, symulacja strat sieci, przejście kampanii w Chrome. Szerokości 360 i 1280 px dla ośmiu wcześniejszych trybów, plansza i kampania sprawdzone na komputerze. Pilot MG otwarty w widoku 390 px.
- Nowe komunikaty wejściowe: card_cancel (slot), adventure (wejście do bieżącego rozdziału), board_move (cell liczony wierszami od zera), campaign_restart (tylko po finale). set_mode obsługuje board i opcjonalne size. Render dodaje mode, rules, buddy i adventure. Zostaje HTTP + SSE.

## Status etapów

| Etap | Zakres | Status |
|------|--------|--------|
| 1A | Symulator w przeglądarce, 4 karty, JSON, TTS, tryb „Skaner i Ładowanie” | GOTOWE (zweryfikowane w przeglądarce) |
| 1B | Mini-gry, Bot-Tester, symulowane czujniki | Przejście przez interfejs sprawdzone w Chrome |
| 2A | 12 kart i pełne tryby | Przejście przez interfejs sprawdzone w Chrome |
| 2B | Narrator AI i Pilot MG | Pilot MG udostępnia 8 zakładek, Świat i Wydarzenia w wersji podstawowej; Narrator szablonowy z pamięcią smoka gotowy; model AI czeka na wybór |
| 2C | MikroNauka | Wbudowana talia i powtórki. Import danych użytkownika w planie |
| 2D | Symulacja terenowa, test serwera mobilnego | GOTOWE w symulacji (test na prawdziwym telefonie czeka na urządzenie) |
| 3A–4C | Sprzęt, montaż, testy terenowe | Później |
| 5A–7 | Plansza, rekwizyty, kampanie, edytor | Działa pierwsza kampania i plansza logiczna. Mechanika XY oraz edytor w planie |

## Etap 1A: zakres i kryteria ukończenia

1. Rdzeń gry (`server/core.py`): czysta logika, bez I/O, deterministyczna (seed, wersja reguł, znaczniki czasu).
2. Protokół JSON: `device_hello`, `card_tap`, `card_hold_start`, `card_hold_end`; odpowiedzi `render`, `narrate`.
3. Rejestr urządzeń (`sim_web`, później `console_01`, `magic_board` itd.) i polecenia adresowane do urządzenia.
4. Minimalny wspólny stan rozgrywki (podzbiór pól z wizji, pkt 9.2).
5. Log zdarzeń zapisywany do pliku JSONL (podstawa Inspektora JSON v2 i powtórek).
6. Symulator w przeglądarce: ekran 1:1 (320x240 logicznie), 4 karty, TTS przez `speechSynthesis`, ikony bitmapowe/rysowane (bez emoji na ekranie logicznym).
7. Tryb „Skaner i Ładowanie”: tap = skan (jedna akcja końcowa), hold = ładowanie, puszczenie = jedna akcja końcowa.
8. Narrator: wypowiedzi mają `scene_id`; nieaktualne są pomijane po zmianie sceny lub resecie.
9. Testy: pytest dla rdzenia, w tym powtórka z logu daje identyczny stan.

Poza zakresem 1A: sloty 5–12, AI, Pilot MG, MikroNauka, czujniki.

## Etap 1B (następny)
- Mini-gry na tym samym rdzeniu (np. „Nie obudź smoka!”, sekwencje żywiołów).
- Bot-Tester: skrypt generujący losowe, ale seedowane sesje i sprawdzający niezmienniki.
- Symulowane czujniki (kolor, ruch, światło, cisza) jako zdarzenia w symulatorze.

## Etap 1B: stan
- Gotowe: tryb `dragon` („Nie obudź smoka!”, deterministyczny z seedem), przełącznik trybów `set_mode`, `tools/bot_tester.py` (`python3 -m tools.bot_tester`).
- Gotowe: tryb `forest_quest` („Strażnicy lasu”) z symulowanymi czujnikami: kolor, ruch, światło, cisza. Komunikat `sensor` (`sensor`, `value`), warunek musi trwać zadany czas (liczony ze znaczników czasu, więc powtórka jest deterministyczna). Test ciszy ma 4 s karencji na dokończenie narracji, potem narrator jest wyciszany.
- Gotowe: tryb `altar` („Ołtarz czterech żywiołów”): 5 rund, kolejność o jedną kartę dłuższa w każdej rundzie, bez przegranej (powtórka po błędzie, podpowiedź słowna po trzecim błędzie w rundzie). Animacja pokazu jest po stronie symulatora; serwer przyjmuje karty w dowolnym momencie.
- Uwaga: symulator wysyła odczyty co 500 ms, więc log szybko rośnie. Do rozważenia przed 2D: wysyłanie tylko przy zmianie plus sygnał podtrzymujący.

## Etap 2A: stan
Kolory kart 5–12 zatwierdzone w obecnej postaci. Moduł `server/modes_full.py`.
- **Katalog 12 kart** (`catalog`): rola każdej karty w 4 kontekstach.
- **Walka RPG** (`rpg_battle`): bohater i potwór po 10 HP, mana 0–5, tarcza do 6. Ogień 4 obrażeń za 1 manę, Woda +3 HP, Natura +1 HP i regeneracja na 3 tury, Wiatr unik, Tarcza +3 pochłaniania, Energia (potwór pomija turę, następna karta też), Księżyc skradanie (potwór pudłuje; po Energii daje podwojenie obrażeń), Słońce 2 obrażenia i oślepienie, Kryształ +2 many, Klucz +3 do następnego ataku, Smok towarzysz (1 obrażenie na turę, jeden raz), Zwój podpowiedź bez zużycia tury.
- **Escape room** (`escape`): tajna kolejność run 1–4 (z seeda), potem Zasilanie, Noc, Dzień, Artefakt, Ochrona, Klucz. Błąd w runach zeruje runy, błąd później nie ma kary. Zwój podpowiada następną kartę.
- **Quiz słówek** (`edu_quiz`): 5 pytań z talii roboczej (docelowo MikroNauka). Karty 1–4 to odpowiedzi A–D. Po 2 błędach jedna zła odpowiedź odpada. Tarcza podpowiada, Energia daje podwójne punkty, Księżyc powtarza, Słońce czyta słowo po angielsku, Kryształ pokazuje wynik, Klucz przechodzi dalej, Smok uczy się słowa, Zwój to instrukcja.
- Zostaje: sprawdzenie wyglądu w prawdziwej przeglądarce, strojenie balansu RPG po pierwszych grach.

## Etap 2B: stan
- **Pilot MG** (`/gm`, urządzenie `gm_pilot`, rola `gm` w `device_hello`): 10 szybkich interwencji (nagroda, wskazówka, smok, pogoda, przejście, kroki, instrukcja, energia, pauza, cofnięcie), zmiana trybu, edycja HP/many/HP potwora w walce RPG, tempo narratora. Każda interwencja trafia do `state["gm"]["history"]` i do logu, więc powtórka jest identyczna.
- **Cofanie** odtwarza log bez ostatniej akcji, która zmieniła stan (szum czujników i same podpowiedzi nie liczą się). Opiera się na determinizmie rdzenia.
- **Pauza** blokuje karty i czujniki z konsol, ale nie zmianę trybu ani reset.
- Zakładki Świat, Wydarzenia, Edukacja są wyłączone do czasu etapów 5, 7 i 2C.
- Uwaga: rola `gm` nie jest uwierzytelniona (każde urządzenie może się tak przedstawić). Wystarczy w sieci domowej, do zmiany przed użyciem w terenie.
- **Narrator szablonowy** (`server/narrator.py`): warianty wypowiedzi dla najczęstszych zdarzeń (nigdy ten sam wariant dwa razy z rzędu), osobny generator losowy, więc narracja nie zmienia przebiegu reguł. To jeszcze nie AI.
- **Smok Iskierka**: 10 poziomów z tabeli wizji (Jajko ... Pradawny smok), doświadczenie za zwycięstwa, zadania terenowe i naukę słówek; pamięć 30 wspomnień. Przy wygranej narrator czasem przywołuje wcześniejsze wspomnienie („Pamiętasz, jak ...”) i ogłasza awans. Zapisywany w profilu (`data/profile.json`), więc wraca po restarcie. Cofnięcie przez MG cofa też doświadczenie.
- **Punkt podłączenia AI**: `narrator.narration_context(state)` zwraca niewielki kontekst (tryb, towarzysz, ostatnie wspomnienia, ekwipunek) celowo bez tajnych wartości (odpowiedzi quizu, kolejność run, cele smoka). Wypowiedzi przechodzą przez `Game.say`, więc model AI zastępuje wybór szablonu w jednym miejscu.
- Zostaje: Narrator AI (wymaga wyboru modelu/usługi, klucza i internetu albo mocniejszego sprzętu), pozostałe funkcje smoka z tabeli (np. misje terenowe prowadzone przez smoka), zakładka Świat i Wydarzenia w Pilocie (etapy 5 i 7).

## Etap 2C: stan
- `server/microlearn.py`: talia (`data/decks/basics_en_pl.json`, 24 słówka), harmonogram w stylu SM-2 (oceny 0–5), trudność słówka (łatwość i odsetek błędów), wybór rundy (zaległe, trudniejsze wcześniej, potem nowe).
- Quiz słówek korzysta z profilu: ocena z liczby błędów, podpowiedzi i czasu odpowiedzi; trudne słówko wraca w tej samej rundzie (maks. 2 razy); dla trudnych podpowiedź podaje pierwszą literę; część pytań to pytania na słuch (słówko ukryte, czytane po angielsku).
- Zapis tylko rzeczywistych powtórek: próba odpowiedzi jest wymagana (samo pominięcie nie zapisuje nic; pominięcie po pomyłce zapisuje nieudaną powtórkę). Cofnięcie przez MG usuwa też powtórkę.
- Profil: `data/profile.json` (poza repozytorium, zapis atomowy). Log sesji: `logs/session-*.jsonl` z nagłówkiem (seed, wersja reguł, profil początkowy); `python3 -m tools.replay <plik>` odtwarza sesję.
- Eksport: `python3 -m tools.export_reviews --scale sm2_0_5|anki_1_4`. **Skala jest wymagana celowo**: trzeba potwierdzić, jakiej używa baza MikroNauki, zanim cokolwiek tam trafi.
- Zostaje: preferencje rodzajów zadań (na razie tylko tłumaczenie i słuch), import talii z MikroNauki, wiele graczy i profili, przeniesienie słówek do pozostałych trybów (RPG, escape room, plansza), aktualizacja dokumentu `PLAN.md` o decyzję w sprawie skali.

## Etap 2D: stan
- **Serwer w terenie**: `docs/TERMUX.md` (Termux, tylko biblioteka standardowa). Nie sprawdzone na prawdziwym telefonie.
- **Odporność na zawodną sieć**: klient numeruje wiadomości (`seq` + `cid` strony) i ponawia je do skutku, a rdzeń odrzuca powtórzony numer. Dublety nie wracają po cofnięciu (`dups` pomijane przy odtwarzaniu). Komunikat `device_hello` po zerwaniu połączenia wznawia bieżący ekran zamiast resetować grę. Odczyty czujników idą paczką (`sensors`) co 500 ms.
- **Dostęp**: opcje `--host`, `--port`, `--gm-code`. Urządzenia `gm_*` wymagają kodu (nagłówek `X-GM-Code`, w strumieniu SSE parametr `code`). Rola `gm` tylko dla identyfikatorów `gm_*`. Podgląd `/api/state` zawiera poprawne odpowiedzi quizu, więc też wymaga kodu. Limit zapytania 64 KB. Kod nie trafia do logu.
- **Symulacja terenowa** (`python3 -m tools.field_sim`): prawdziwy serwer HTTP, fałszywy zegar, 30% straconych zapytań i 20% straconych odpowiedzi (wariant 50% i 40% też przechodzi). Sprawdza zadania terenowe, brak podwójnych akcji, pauzę, cofanie, ponowne połączenia, kody dostępu i wierność logu. Przy wyłączonej ochronie przed dubletami test wykrywa błędy.
- Zostaje: pomiar na prawdziwym telefonie (opóźnienia, bateria, zasięg hotspotu), WebSocket zamiast SSE, HTTPS, uwierzytelnienie lepsze niż wspólny kod, tryb autonomiczny konsoli (4C).

## Decyzje otwarte (przed sprzętem)
Serwer w terenie (Termux/PWA), wariant ESP32 CYD i piny, makieta obudowy, biblioteka ikon bitmapowych, wyciszanie głośnika podczas testu ciszy, zakłócenia Halla od planszy.

## Transport
Etap 1A używa HTTP + SSE (biblioteka standardowa, brak dostępu do pip w środowisku). Logika nie zależy od transportu. Przejście na WebSocket to wymiana `server/app.py`.

## Uruchomienie
```
python3 -m server.app          # symulator: http://localhost:8000, Pilot MG: http://localhost:8000/gm
python3 -m server.app --host 0.0.0.0 --gm-code KOD   # w sieci (hotspot), patrz docs/TERMUX.md
python3 -m tools.field_sim     # symulacja zawodnej sieci terenowej
python3 -m tools.bot_tester    # losowi gracze i niezmienniki
python3 -m pytest -q
```
