# Plan kreatora przygód

Kolejność ważności dokumentów: USTALENIA.md → ten plan → POMYSLY.md → księga.

## Architektura

| Katalog | Odpowiada za |
|---|---|
| `src/model` | Dane projektu: tworzenie, naprawa przy wczytaniu, zależności, sprawdzanie przygody. Bez interfejsu, w pełni testowane. |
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
- **Misje**, **plansze**, **zmienne świata** mają miejsce w formacie, a edytory powstaną w etapie 2.
- **Rozgrywka** będzie osobnym zapisem, nigdy częścią projektu.
- **Pliki** (obrazki, później nagrania) są w projekcie jako `assets`.

Nowa wersja formatu = nowa funkcja w `MIGRATIONS` w `src/model/normalize.js`. Nigdy nie zmieniamy znaczenia istniejącego pola.

## Co wzięto z rozdziałów 22–23 (gałąź Kiro)

Nastrój przeciwnika zamiast punktów życia, zapowiadany zamiar, trzy drogi Serce/Spryt/Odwaga, zakończenie zależne od drogi, dwie nazwy miejsca, misje z klocków. Odrzucono telefony dzieci i plecak na 4 miejsca.

## Etapy

- [ ] **1. Fundament**: model, zapis, mapa, postacie, przeciwnicy, przedmioty, przykład
- [ ] **2. Opowieść**: misje, dialogi, plansze i spotkania, sprawdzanie, próba na komputerze
- [ ] **3. Gra**: telefon prowadzącego, „Pokaż dzieciom”, wydruki, przeniesienie na telefon
