# Kreator przygód

Aplikacja dla dorosłego do budowania rodzinnych przygód na mapie. Dzieci grają bez komórek.

## Uruchomienie (Windows)

1. Pobierz repozytorium albo sam katalog `kreator`.
2. Kliknij dwa razy **START.bat**. Potrzebny jest Python 3.10 lub nowszy, bez dodatkowych pakietów.
3. Kreator otworzy się w przeglądarce pod adresem `http://localhost:8791`. Zostaw czarne okno otwarte.

Mac i Linux: `python3 start.py`.

Nie otwieraj `dist/index.html` bezpośrednio. OpenStreetMap odmawia obrazów mapy stronom otwartym z pliku.

## Pierwsze kroki

- **Otwórz przykład** pokazuje gotową przygodę w narysowanym ogrodzie.
- **Miejsce, Obszar, Trasa** nad mapą to narzędzia do rysowania. Klawisze: `M`, `O`, `T`, powrót `V` lub `Esc`.
- **Dodaj mapę**: prawdziwa okolica, własny rysunek (zdjęcie szkicu) albo czysta kartka.
- **Oczami dzieci** ukrywa sekrety i prawdziwe nazwy.
- **Misje** składasz z klocków: scena, dojście, rozmowa, zagadka, zadanie, wybór, znalezienie, spotkanie, zakończenie. **Ułóż szkic** zrobi pierwszą wersję z tego, co już jest na mapie.
- **Plansze** to spotkania z przeciwnikami. Przeciwnik ma złość zamiast punktów życia i nikt nie ginie.
- **Wypróbuj** pokazuje telefon prowadzącego na ekranie komputera. Możesz zacząć od dowolnego kroku.
- **Sprawdź** przechodzi przygodę wszystkimi drogami i wypisuje, co poprawić przed wyjściem.
- `Ctrl+Z` cofa, `Ctrl+K` szuka, `Ctrl+D` powiela, `Ctrl+S` otwiera historię wersji.

## Gdzie są moje przygody

W tej przeglądarce na tym komputerze. Wyczyszczenie danych przeglądarki je usunie, dlatego co jakiś czas użyj **Zapisz do pliku**. Plik zawiera sekrety i położenie miejsc.

Do internetu trafiają tylko: obszar oglądanej mapy (serwer podkładu) i tekst wpisany w wyszukiwarkę mapy (Nominatim).

## Dla programisty

`npm ci`, `npm run build`, `npm test` (model i silnik), `npm run e2e` (Playwright, podstawione kafelki). Zbudowany `dist/` jest w repozytorium. Architektura: [PLAN.md](PLAN.md).
