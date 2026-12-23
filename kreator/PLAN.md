# Plan kreatora przygód

Kolejność ważności dokumentów: USTALENIA.md → ten plan → POMYSLY.md → księga.

## Architektura

| Katalog | Odpowiada za |
|---|---|
| `src/model` | Dane projektu: tworzenie, naprawa przy wczytaniu, zależności, sprawdzanie przygody. Bez interfejsu, w pełni testowane. |
| `src/engine` | Silnik gry: misje, warunki, skutki, spotkania, przechodzenie wszystkich dróg. Nie zna interfejsu. |
| `src/play` | Ekrany prowadzącego (`Phone.jsx`, `Meet.jsx`) i próba na komputerze (`Trial.jsx`) |
| `src/state` | Bieżący projekt, cofnij/ponów, baza IndexedDB, autozapis, historia wersji |
| `src/map` | Leaflet: podkłady, rysowanie i przesuwanie obiektów |
| `src/ui` | Ekrany i formularze (Preact) |
| `src/data` | Gotowa biblioteka i przykładowa przygoda |
| `dist` | Zbudowana aplikacja. Jest w repozytorium, żeby do uruchomienia nie był potrzebny Node |

Zasady: plik najwyżej kilkaset linii, dane osobno od kodu, silnik gry nie zna interfejsu.

## Dane (format `dolina-kreator`, wersja 1)

- **Projekt** ma wiele **map**. Mapa jest *terenowa* (OpenStreetMap, ortofoto) albo jest *planem* (plan domu, własny rysunek). Dzięki temu jedna przygoda łączy park, ogród i dom.
- Na mapach leżą **miejsca**, **obszary** (w tym „tu nie wchodzimy”) i **trasy**. Każde ma nazwę prawdziwą i nazwę z krainy.
- **Postacie**, **przeciwnicy**, **przedmioty** są wspólne dla projektu.
- **Misje** (`quests`) to lista kroków z odnogami, **plansze** (`boards`) to spotkania, **zdarzenia i liczniki** (`vars`) łączą misje z rozmowami (`chars[].talk`).
- Wszystkie odwołania między rzeczami zna `src/model/refs.js`. Nowe pole z odwołaniem trzeba tam dopisać, a usuwanie, kopiowanie i naprawa pliku zadziałają same.
- **Rozgrywka** będzie osobnym zapisem, nigdy częścią projektu.
- **Pliki** (obrazki, później nagrania) są w projekcie jako `assets`.

Nowa wersja formatu = nowa funkcja w `MIGRATIONS` w `src/model/normalize.js`. Nigdy nie zmieniamy znaczenia istniejącego pola.

## Co wzięto z rozdziałów 22–23 (gałąź Kiro)

Nastrój przeciwnika zamiast punktów życia, zapowiadany zamiar, trzy drogi Serce/Spryt/Odwaga, zakończenie zależne od drogi, dwie nazwy miejsca, misje z klocków. Odrzucono telefony dzieci i plecak na 4 miejsca.

## Etapy

- [x] **1. Fundament**: model, zapis, mapa, postacie, przeciwnicy, przedmioty, przykład
- [x] **2. Opowieść**: misje, dialogi, plansze i spotkania, sprawdzanie, próba na komputerze
- [ ] **3. Gra**: telefon prowadzącego, „Pokaż dzieciom”, wydruki, przeniesienie na telefon

## Stan po etapie 1

Działa: mapy (prawdziwa, własny rysunek, czysta kartka), miejsca, obszary, trasy, postacie, przeciwnicy, przedmioty, biblioteka gotowa i własna, sprawdzanie, wyszukiwanie, cofnij/ponów, autozapis, historia wersji, eksport i import, ostrzeżenie o drugiej karcie, układ na telefon, ciemny motyw.

Niesprawdzone, bo sieć tej sesji blokuje te adresy albo brak sprzętu: prawdziwe kafelki OpenStreetMap, topo i ortofoto Geoportalu, wyszukiwarka Nominatim, START.bat na Windows, prawdziwy telefon. Testy używają podstawionych obrazów mapy.

Założenia przyjęte bez pytania: adres `localhost:8791` jest stały (zmiana portu ukryłaby zapisane przygody); wczytany plik zawsze tworzy nową kopię; na telefonie nazwy obszarów nie są rysowane na mapie, bo nachodziły na pinezki.

## Stan po etapie 2

Działa: misje z 9 rodzajów klocków z warunkami, skutkami, odnogami i zakończeniami; rozmowy z wyborami; plansze z otoczeniem, zmianami nastroju i zapowiedziami; szkic misji z mapy; próba całej przygody lub od wybranego kroku; sprawdzanie, które naprawdę przechodzi wszystkie drogi. Z POMYSLY.md: 1, 2, 4, 5, 6. Przykład ma pełną misję z czterema zakończeniami i misję poboczną.

Zasady spotkania: prowadzący wybiera drogę i ocenia pomysł (Prawie, Udało się, Wspaniale). „Prawie” daje Iskrę, którą można wzmocnić następny pomysł. Powtórzenie drogi osłabia ją o 1, ale nigdy do zera. Dziecko z darem pasującym do drogi dodaje 1, raz na poziom w spotkaniu. Zakończenie zależy od drogi użytej najczęściej.

Założenia przyjęte bez pytania: krok misji zawsze odkrywa swoje ukryte miejsce; krok z niespełnionym warunkiem jest pomijany; zła odpowiedź też daje Iskrę; prowadzący może pominąć każdy krok; próba nie jest zapisywana i znika po odświeżeniu strony.

Naprawiony błąd etapu 1: szybkie cofnięcie zmiany mogło zostawić napis „Zapisuję…” na stałe.

## Następny krok (etap 3)

1. Tryb gry na telefonie: `Phone.jsx` już przyjmuje przygodę, stan i funkcję, więc potrzebuje tylko trwałego zapisu rozgrywki (nowy magazyn `plays` w `state/db.js`) i ekranu startowego z imionami dzieci.
2. „Pokaż dzieciom”: duży obrazek bez sekretów, powrót przez przytrzymanie.
3. GPS w `go` (odległość i kierunek), skaner QR z ręcznym obejściem.
4. Wydruki: mapa krainy, karty postaci i rzeczy, plansza, tajne misje (pomysł 3), kody QR, lista przed wyjściem i do sprzątania (7), kronika na dobranoc (8).
5. Przeniesienie na telefon: plik i PWA. Hosting z HTTPS to decyzja użytkownika.
6. Raport końcowy po polsku ze zrzutami.

Testy: `npm test`, `npm run e2e` (sześć ścieżek równolegle, kilkanaście sekund). Zrzuty trafiają do `e2e/out`.
