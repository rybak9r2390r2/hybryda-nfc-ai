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
- [x] **3. Gra**: telefon prowadzącego, „Pokaż dzieciom”, wydruki, przeniesienie na telefon
- [x] **4. Śledztwo**: reakcje, notes, przepisy, wielki finał, nowa historia

## Stan po etapie 1

Działa: mapy (prawdziwa, własny rysunek, czysta kartka), miejsca, obszary, trasy, postacie, przeciwnicy, przedmioty, biblioteka gotowa i własna, sprawdzanie, wyszukiwanie, cofnij/ponów, autozapis, historia wersji, eksport i import, ostrzeżenie o drugiej karcie, układ na telefon, ciemny motyw.

Niesprawdzone, bo sieć tej sesji blokuje te adresy albo brak sprzętu: prawdziwe kafelki OpenStreetMap, topo i ortofoto Geoportalu, wyszukiwarka Nominatim, START.bat na Windows, prawdziwy telefon. Testy używają podstawionych obrazów mapy.

Założenia przyjęte bez pytania: adres `localhost:8791` jest stały (zmiana portu ukryłaby zapisane przygody); wczytany plik zawsze tworzy nową kopię; na telefonie nazwy obszarów nie są rysowane na mapie, bo nachodziły na pinezki.

## Stan po etapie 2

Działa: misje z 9 rodzajów klocków z warunkami, skutkami, odnogami i zakończeniami; rozmowy z wyborami; plansze z otoczeniem, zmianami nastroju i zapowiedziami; szkic misji z mapy; próba całej przygody lub od wybranego kroku; sprawdzanie, które naprawdę przechodzi wszystkie drogi. Z POMYSLY.md: 1, 2, 4, 5, 6. Przykład ma pełną misję z czterema zakończeniami i misję poboczną.

Zasady spotkania: prowadzący wybiera drogę i ocenia pomysł (Prawie, Udało się, Wspaniale). „Prawie” daje Iskrę, którą można wzmocnić następny pomysł. Powtórzenie drogi osłabia ją o 1, ale nigdy do zera. Dziecko z darem pasującym do drogi dodaje 1, raz na poziom w spotkaniu. Zakończenie zależy od drogi użytej najczęściej.

Założenia przyjęte bez pytania: krok misji zawsze odkrywa swoje ukryte miejsce; krok z niespełnionym warunkiem jest pomijany; zła odpowiedź też daje Iskrę; prowadzący może pominąć każdy krok; próba nie jest zapisywana i znika po odświeżeniu strony.

Naprawiony błąd etapu 1: szybkie cofnięcie zmiany mogło zostawić napis „Zapisuję…” na stałe.

## Stan po etapie 3

Działa: gra na telefonie z zapisem po każdym ruchu i powrotem po odświeżeniu, drużyna z imionami i darami, tajne misje, „Pokaż dzieciom”, GPS z odległością i kierunkiem, skaner QR, naklejki NFC, krótkie kody wpisywane ręcznie, wydruki, lista rzeczy, opowieść na dobranoc, wysyłanie na telefon przez Wi-Fi, instalacja jako aplikacja przy HTTPS.

- Rozgrywki są w magazynie `plays` (baza w wersji 2). Stare przygody zostają, co sprawdza test.
- `src/print` rysuje wydruki. Nazwy zestawów w `sheets.jsx` są klasami CSS, więc nie mogą się powtarzać z klasami ekranu.
- `start.py --phone` wystawia w domowej sieci tylko katalog `dist` i jedną przygodę pod losowym linkiem. Wysyłać może tylko komputer z kreatorem.

Założenia przyjęte bez pytania: przygoda przysłana drugi raz zastępuje poprzednią na telefonie, a stara wersja trafia do historii; położenie z GPS nigdzie się nie zapisuje; przeciwnik na mapie dla dzieci jest znakiem zapytania.

Niesprawdzone, bo wymaga prawdziwego sprzętu lub internetu: kafelki OpenStreetMap i wyszukiwarka miejsc (w testach są podstawione), `START.bat` i `TELEFON.bat` na Windowsie, zapora Windows, prawdziwy telefon, aparat, NFC, GPS w terenie, drukarka.

## Stan po części „Śledztwo”

Działa: reakcja przy każdej odpowiedzi dzieci, ogłaszanie nowych misji, opis, kiedy zacznie się czekająca misja, notes detektywa, przepisy, wielki finał, wybór „W ogrodzie” lub „W domu”, wydruki detektywa. Przykład to śledztwo z misją główną, listem na początek i trzema misjami pobocznymi.

- Trop to przedmiot rodzaju `clue`. Przepisy są w kolekcji `recipes`, a podejrzani w kroku rodzaju `finale`.
- Złe oskarżenie daje śmieszne alibi, podpowiedź i Iskrę. Nieudane łączenie niczego nie zabiera.
- `spot()` wybiera prawdziwe miejsce i przygotowanie dla domu albo ogrodu.
- `explore.js` pomija drogi, które różnią się tylko kolejnością. Test porównuje go ze zwykłym przechodzeniem na 400 losowych przygodach.

Założenia przyjęte bez pytania: rozmowa doprowadzona do końca sama zalicza krok misji; okulary Profesora nie są konieczne, ale dają lepsze zakończenie.

Naprawiony błąd: pierwsze dotknięcie mapy w telefonie mogło przewinąć ekran i nie otworzyć miejsca.

## Wędrowcy, lisek i wilczek

Trasa ma teraz pola `who` (postać) i `stops` (przystanki z tekstem do przeczytania). Pozycja w grze to `play.walk`, a całą logikę trzyma `src/engine/walk.js`. Wędrowiec nie wpływa na warunki misji, więc sprawdzanie dróg go pomija.

W przykładzie: mapa użytkownika, Nela roznosi pocztę do sześciu miejsc, a Lisek Drzemek i Lunek są świadkami z własnymi misjami i tropami („Latające paski”, „Most bez strażnika”). Obie misje są nieobowiązkowe.

Świadomie nie ma: chodzenia w czasie rzeczywistym (przesuwa prowadzący), liska i wilczka wśród podejrzanych, przenoszenia postaci skutkiem misji (Lunek zostaje na mapie w kryjówce).

## Do decyzji użytkownika

1. **HTTPS albo aplikacja na Androida.** Dopiero wtedy w parku zadziałają GPS, skaner i gra bez zasięgu Wi-Fi.
2. **Kilka telefonów w jednej grze.** Wymaga serwera.

Testy: `npm test`, `npm run e2e` (jedenaście ścieżek równolegle). Zrzuty i pliki PDF trafiają do `e2e/out`.
