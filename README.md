# Hybryda NFC-AI • Iskierka i pięć zaginionych run

Rodzinna przygoda na jednym komputerze. Gracie razem, używając wirtualnego czytnika, kart i czujników. Pierwsza kampania łączy dziewięć trybów w dziesięć rozdziałów.

## Uruchomienie w Windows

1. Rozpakuj całe archiwum. Potrzebny jest Python 3.10+ i przeglądarka. Wersja sprawdzona w Pythonie 3.12 z Chrome.
2. Otwórz **URUCHOM_HYBRYDE.bat**. Konsola uruchamia lokalny serwer i otwiera przeglądarkę. Jeśli karta się nie otworzy, skopiuj adres z okna serwera. Nie otwieraj bezpośrednio pliku HTML.
3. Kliknij **Tajemnicze jajko** w lewym górnym rogu, następnie **Ogień**. Po zdobyciu celu kliknij tytuł kolejnego rozdziału. Pierwszą runę zdobędziesz, trzymając Ogień przez dwie sekundy w drugim rozdziale.
4. Zamknij serwer przez Ctrl+C po grze. Uruchamiaj jedną kopię na folder, żeby nie nadpisać profilu równoległą sesją.

Na innych systemach uruchom w katalogu projektu `python3 -m tools.start`. Do gry wystarcza standardowa biblioteka Pythona. Głos zależy od syntezatora i głosów dostępnych w przeglądarce. Narrator domyślnie używa gotowych wariantów tekstu. Opcjonalne wypowiedzi można przygotować z lokalnym modelem. Program nie wywołuje płatnego API.

## Przy stole

- **Karty** reagują na kliknięcie, dotyk i klawisz spacji lub Enter po ustawieniu fokusu. Przeciągnięcie poza kartę i puszczenie anuluje ruch. Escape przerywa gest.
- **Las** ma przyciski symulujące otoczenie. Wykonaj polecenie i zaczekaj na wypełnienie paska. Suwaki zostały w panelu ręcznej regulacji.
- **Świątynia** rozświetla karty po kolei. Zaczekaj na swoją kolej.
- **Podziemia** obsługują kliknięcie sąsiedniego pola i klawisze strzałek. Zbierz niebieski kryształ. Kiedy goblin stanie tuż obok, użyj Ognia. Dotrzyj do złotej bramy. W samodzielnej grze można też wybrać planszę 10 × 10.
- **Pilot MG** otwiera drugą kartę przeglądarki. Dorosły może podpowiadać, zatrzymywać grę i cofać akcje. Warsztat pokazuje ostatnie komunikaty konsoli.
- **Zapis** jest automatyczny po rozdziale. Wyjście do innego trybu zachowuje ukończone rozdziały. Przerwany rozdział zaczyna się od początku. Po finale możesz powtórzyć przygodę z zachowaniem postępu nauki i doświadczenia Iskierki.

Profil pozostaje lokalnie w `data/profile.json`. Dzienniki sesji w `logs/` mogą zawierać dane profilu. Oba miejsca są wyłączone z Git. Przy zmianie katalogu skopiuj swój profil po zatrzymaniu serwera. Nie publikuj plików z rozgrywki.

## Iskierka i głos smoka

Kliknij smoka w bocznym panelu, aby obejrzeć ostatnie wspomnienia i sprawdzić, ile doświadczenia brakuje do awansu. Podczas próby ciszy Iskierka drzemie. Przy zdobyciu doświadczenia macha skrzydłami. Można ograniczyć animacje w ustawieniach systemowych.

W **Pilocie MG → Narrator** wybierz **Przygotuj wypowiedź**. Popraw tekst i kliknij **Przekaż graczom**. Aby usłyszeć lektora, odznacz wyciszenie na konsoli. Podgląd nie zużywa tury. Przy zmianie sceny, pauzie lub aktywnej próbie ciszy serwer blokuje nieaktualną wypowiedź.

Opcjonalnie uruchom Ollamę z już zainstalowanym lokalnym modelem. Wybierz **Sprawdź Ollamę**, a potem model z listy. Serwer odpyta lokalny port 11434. Do wygenerowania tekstu wysyła numer sceny, tryb, pogodę, poziom i dwa ostatnie wspomnienia. Nie pobiera modeli. Brak odpowiedzi uruchamia wariant tekstowy. Tekst przekazany graczom trafia do lokalnego dziennika sesji.

## Pod planszą

W Podziemiach rozwiń **Pod planszą · symulator XY** i rusz bohaterem. Po ruchu goblina możesz odtworzyć sam przejazd i zmienić średnicę podstawek lub średnią prędkość przesuwu. Odtwarzanie nie rusza figurek w grze. Podgląd zatrzyma się, gdy luz względem bohatera lub kryształu spadnie poniżej 3 mm.

Model pokazuje pojedynczy odcinek ruchu na polach 45 mm. Oblicza odległości między okrągłymi podstawkami. Ściany ograniczają trasę na siatce. Brakuje modelu pola magnetycznego, tarcia, przechyłu i obrysu wystających części figurek. To nie jest sterownik sprzętu. Brama i skrzynia reagują na ukończenie Podziemi i Escape roomu.

## Kontrola jakości

```sh
python -m pytest -q
python -m tools.bot_tester
python -m tools.field_sim
python -m tools.browser_check
```

Pierwszy test wymaga pytest. Ostatni wykorzystuje opcjonalny pakiet playwright i lokalny Chrome. Używa tymczasowej sesji i zapisuje zrzuty w logs. Kontrola przeglądarki korzysta z informacji silnika do wyboru poprawnych odpowiedzi. Nie mierzy trudności gry dla dziecka. Dźwięk jest wyciszony.

Dalszy zakres i stan prac opisuje [PLAN.md](PLAN.md).
