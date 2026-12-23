# Kreator przygód

Aplikacja dla dorosłego do budowania rodzinnych przygód na mapie. Dzieci grają bez komórek.

## Uruchomienie (Windows)

1. Pobierz repozytorium albo sam katalog `kreator`.
2. Kliknij dwa razy **START.bat**. Potrzebny jest Python 3.10 lub nowszy, bez dodatkowych pakietów.
3. Kreator otworzy się w przeglądarce pod adresem `http://localhost:8791`. Zostaw czarne okno otwarte.

Mac i Linux: `python3 start.py`.

Nie otwieraj `dist/index.html` bezpośrednio. OpenStreetMap odmawia obrazów mapy stronom otwartym z pliku.

## Pierwsze kroki

- **Otwórz przykład** pokazuje gotową przygodę na mapie autora przygody.
- **Miejsce, Obszar, Trasa** nad mapą to narzędzia do rysowania. Klawisze: `M`, `O`, `T`, powrót `V` lub `Esc`.
- **Dodaj mapę**: prawdziwa okolica, własny rysunek (zdjęcie szkicu) albo czysta kartka.
- **Oczami dzieci** ukrywa sekrety i prawdziwe nazwy.
- **Misje** składasz z klocków: scena, dojście, rozmowa, zagadka, zadanie, wybór, znalezienie, spotkanie, łączenie rzeczy, wielki finał, zakończenie. **Ułóż szkic** zrobi pierwszą wersję z tego, co już jest na mapie.
- **Plansze** to spotkania z przeciwnikami. Przeciwnik ma złość zamiast punktów życia i nikt nie ginie.
- **Trasa** może mieć wędrowca: wybierz postać i przystanki. W grze dotykasz „Idzie dalej”, a postać staje przy następnym miejscu. Pluszaka lub kartę przestawiasz ręcznie.
- **Przepisy** łączą kilka znalezionych rzeczy w nową, na przykład kijek, sznurek i magnes w wędkę.
- **Śledztwo**: rzeczy rodzaju „Trop” trafiają do notesu detektywa, a w wielkim finale dzieci pokazują je podejrzanym.
- **Wypróbuj** pokazuje telefon prowadzącego na ekranie komputera. Możesz zacząć od dowolnego kroku.
- **Sprawdź** przechodzi przygodę wszystkimi drogami i wypisuje, co poprawić przed wyjściem.
- **Przygotuj** ma trzy części: wydruki dla dzieci (mapa, list, karty, tajne misje, plansze, kody), listę rzeczy do spakowania i posprzątania oraz wysłanie przygody na telefon.

## Gra na telefonie

1. Zamknij okno kreatora i uruchom `TELEFON.bat` zamiast `START.bat`. Gdy Windows zapyta o sieć, pozwól tylko na sieci prywatne.
2. W kreatorze wybierz **Przygotuj**, potem **Telefon** i **Wyślij na telefon**. Zeskanuj kod aparatem telefonu.
3. Wpisz imiona dzieci i wybierz **Zaczynamy**. Gra zapisuje się po każdym ruchu, więc można ją przerwać i wrócić.

### Każdy dorosły ma swoją rolę

Każdy skanuje ten sam kod. Jedna osoba wybiera **Prowadzę zabawę**, pozostałe **Gram postać** i zaznaczają, kogo grają (można kilka postaci). Aktor widzi tylko swoją rolę: jak grać, swoją tajemnicę, sceny po kolei, odpowiedzi na pytania dzieci i swoje kwestie w finale. Telefony nie są połączone, więc każdy sam odhacza sceny, które już były. Po zmianie przygody na komputerze wyślij ją jeszcze raz i niech każdy zeskanuje nowy kod.

Telefon trzyma dorosły. **Pokaż dzieciom** zostawia na ekranie sam obrazek, a wraca dopiero po przytrzymaniu przycisku.

Tak wysłana gra ma dwa ograniczenia: strona musi się wczytać w zasięgu domowego Wi-Fi, a przeglądarka nie włączy GPS ani aparatu. Miejsca zaliczasz wtedy przyciskiem albo krótkim kodem z wydruku.
- `Ctrl+Z` cofa, `Ctrl+K` szuka, `Ctrl+D` powiela, `Ctrl+S` otwiera historię wersji.

## Gdzie są moje przygody

W tej przeglądarce na tym komputerze. Wyczyszczenie danych przeglądarki je usunie, dlatego co jakiś czas użyj **Zapisz do pliku**. Plik zawiera sekrety i położenie miejsc.

Do internetu trafiają tylko: obszar oglądanej mapy (serwer podkładu) i tekst wpisany w wyszukiwarkę mapy (Nominatim).

## Dla programisty

`npm ci`, `npm run build`, `npm test` (model i silnik), `npm run e2e` (Playwright, podstawione kafelki). Zbudowany `dist/` jest w repozytorium. Architektura: [PLAN.md](PLAN.md).
