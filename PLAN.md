# Hybryda NFC-AI: plan realizacji

Zasada: 100% Simulation-First. Brak zakupów i sprzętu, dopóki symulator nie działa idealnie.

## Status etapów

| Etap | Zakres | Status |
|------|--------|--------|
| 1A | Symulator w przeglądarce, 4 karty, JSON, TTS, tryb „Skaner i Ładowanie” | GOTOWE (zweryfikowane w przeglądarce) |
| 1B | Mini-gry, Bot-Tester, symulowane czujniki | GOTOWE (do weryfikacji wyglądu w przeglądarce) |
| 2A | 12 kart i pełne tryby | W TRAKCIE: katalog 12 kart gotowy; zasady trybów czekają na decyzje |
| 2B | Narrator AI i Pilot MG | Plan |
| 2C | MikroNauka | Plan |
| 2D | Symulacja terenowa, test serwera mobilnego | Plan |
| 3A–4C | Sprzęt, montaż, testy terenowe | Później |
| 5A–7 | Plansza, rekwizyty, kampanie, edytor | Przyszłość |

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
- Gotowe: `CARD_CATALOG` (12 kart, symbole, nazwy, kolory, role w 4 kontekstach: RPG, edukacja, teren, escape room), tryb `catalog` z komunikatem `set_context`. Starsze tryby nadal akceptują tylko sloty 1–4.
- Do zatwierdzenia: kolory kart 5–12 (propozycja robocza), zasady mechaniczne dla każdej roli (np. co dokładnie robi „Unik” albo „Tarcza” w RPG), wybór pierwszego pełnego trybu na 12 kartach.
- Zostaje: pierwszy pełny tryb RPG na 12 kartach po zatwierdzeniu zasad.

## Decyzje otwarte (przed sprzętem)
Serwer w terenie (Termux/PWA), wariant ESP32 CYD i piny, makieta obudowy, biblioteka ikon bitmapowych, wyciszanie głośnika podczas testu ciszy, zakłócenia Halla od planszy.

## Transport
Etap 1A używa HTTP + SSE (biblioteka standardowa, brak dostępu do pip w środowisku). Logika nie zależy od transportu. Przejście na WebSocket to wymiana `server/app.py`.

## Uruchomienie
```
python3 -m server.app          # http://localhost:8000
python3 -m pytest -q
```
