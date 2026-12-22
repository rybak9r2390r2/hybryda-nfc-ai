# Dolina Iskierki • księga gry i przewodnik do dalszej pracy

**Wersja 1.5 • projekt pracowni świata i gry w domu i ogrodzie**

Repozytorium [rybak9r2390r2/hybryda-nfc-ai](https://github.com/rybak9r2390r2/hybryda-nfc-ai/tree/main) · gałąź `main` · sprawdzony punkt odniesienia `095b83df61e20b308135ff5ec6e024cf48c3bc13`.

> **Gdyby z całej gry została jedna scena.** Dwoje dzieci kuca obok kartonu. Ze środka słychać cichutkie mruczenie. Jedno odtwarza rytm łapkami, drugie przytyka do pudełka papierowy klucz. Z kartonu odzywa się bardzo poważny głos. „Dziękuję za otwarcie drzwi. Czy możecie je teraz zamknąć? Chcę wejść jeszcze raz”. Dzieci wybuchają śmiechem. Telefon przez cały czas trzyma dorosły.

## 1. Start dla Kiro, Claude’a lub kolejnej rozmowy

Skopiuj poniższy akapit razem z plikiem albo wskaż ten plik w repozytorium.

> Przejmujesz rodzinną grę „Dolina Iskierki” w projekcie Hybryda NFC-AI. Przeczytaj tę księgę w całości. Rozmawiamy po polsku. Obowiązuje nowy kierunek z rozdziału 22. Zacznij od niego, a rozdziały 20 i 21 traktuj jako dotychczasowy stan. Najpierw projekt i próba bez kodu, sprawdź stan repozytorium i zachowaj istniejące zapisy. Wcześniejsze plany opisują historię pomysłów. Android czeka do sprawdzenia zabawy na PC. Każdą nowość trzeba móc przetestować na jednym komputerze bez telefonu i zakupów. Nie uruchamiaj samoczynnie okien ani plików BAT u użytkownika. Przy zmianach wykonaj testy bez okien i napisz, czego nie sprawdziłeś na żywo. Pobierz aktualny stan z main. Nowe prace prowadź na osobnej gałęzi, a scalenie z main uzgodnij z użytkownikiem. Nie modyfikuj Planera2. Jeżeli nie widzisz repozytorium, korzystaj z opisu poniżej i zaznacz, że stan kodu pozostaje niezweryfikowany.

**Punkt wznowienia.** Rozdział 22 zmienia kierunek. Gra toczy się na telefonach w domu i ogrodzie, komputer służy dorosłemu do budowy i symulacji. [Port Gwiazd](pc/README.md) i Poczta Kuzynów pozostają grywalne na komputerze. Wspólne zainteresowania, życzliwość i kontakt na odległość bez obowiązku posiadania telefonu są priorytetem.

## 2. Co ma zostać w pamięci po zabawie

Rodzinna przygoda dla dzieci około siedmiu lat i dorosłego prowadzącego. Rozgrywamy ją w pokoju, ogrodzie, parku lub na spacerze. Największą frajdę ma dawać to, że dzieci czegoś dokonały razem, a postacie to zapamiętały. Dziecko ma móc opowiedzieć „Uratowaliśmy kocią pocztę, bo odkryliśmy, że listonoszka śpi w paczce”.

### Kierunek ustalony z rodziną

- **Prawdziwe rekwizyty.** Duże filcowe owoce z naklejkami NFC, papierowe zwoje, karty zaklęć, klucze i fragmenty mapy. Jeden skan zabiera rzecz, kolejne świadome przyłożenie w odpowiedniej scenie jej używa.
- **Telefon wraca do kieszeni.** Krótka wskazówka głosowa, zadanie w świecie, krótki powrót z wynikiem. Małe dzieci mogą zagrać bez osobistego telefonu. Dla prowadzącego mapa, opcjonalna duża strzałka na postoju oraz możliwość powtórzenia podpowiedzi.
- **Pracownia dorosłego i przygoda dzieci.** Dorosły zna teren, oznacza miejsca, wybiera postacie i rozstawia przedmioty. Dzieci odkrywają tylko potrzebny fragment tajemnicy.
- **Przyjaźń ze stworzeniami.** Spotkanie, uspokojenie, nakarmienie, opieka, ewolucje, talent na wyprawie i pomoc w walce. Dużo gatunków i indywidualnych osobników. Przerwa w grze nie może krzywdzić pupila.
- **Kooperacja.** Osobne ścieżki, wspólne cele, wymiany za obustronną zgodą i pomoc dla kogoś, kto utknął. Wznowienie od razu na mapie.
- **Humor.** Zwierzęta mają własne interesy, drobne wady i zabawne odruchy. Potrafią droczyć się ze sobą. Nigdy nie wyśmiewają dziecka.
- **Sprzęt.** Docelowo Android, w rodzinie OnePlus Nord CE 3 Lite 5G. Starsze telefony mogą siedzieć za kartonowymi postaciami. Na razie mamy jeden komputer do testowania całej zabawy. Arduino, ESP32 i ruchoma plansza magnetyczna są opcjonalnymi dodatkami.

## 3. Mapa istniejącej pracy

To oddzielne części projektu. Nie zakładaj, że dzielą zapis, mają wspólny serwer albo że wszystko znajduje się w APK.

| Część | Co jest w repozytorium | Granica obecnej wersji |
|---|---|---|
| Kampania PC | [README.md](README.md), [PLAN.md](PLAN.md), `server/`, `web/`, `tests/`, `tools/`. Wirtualne wydanie 2B.4, kampania „Iskierka i pięć zaginionych run”, dziewięć trybów, dziesięć rozdziałów, karty, czujniki, Pilot MG i opcjonalny podgląd narracji. Start przez `URUCHOM_HYBRYDE.bat`. | Rodzina przetestowała kampanię. To wcześniejsza linia gry. Historia w PLAN.md obejmuje także przyszłe aspiracje. |
| Android | [android/README.md](android/README.md), `android/MainActivity.java`, `android/assets/game.js`, `art.js`, `style.css`, `index.html`. Lokalna gra w WebView. Tryb domowy, pomiar dystansu GPS, czujnik bezruchu, dzienna nagroda NFC-A. | **Udostępniony APK ma wersję 0.1.** Kod i przeglądarkowy [plik 0.2](android/releases/Dolina-Iskierki.html) zawierają leśny plecak. Plik HTML ma osobny zapis i symulowany spacer. Nie potwierdzono aktualizacji 0.2 na fizycznym telefonie. |
| Dwa brzegi | [Makieta](android/koncepcja/Dwa-brzegi.html), [plan](android/koncepcja/Plan.md), [30 kart misji](android/koncepcja/Misje.md). Maja i Olek, własne zadania, wspólne uratowanie Lunka. | Dwa profile na jednym urządzeniu. AR, skany, kierunek i sieć są symulowane. Edytor pozwala zmieniać punkty na szkicu. |
| Głosy Doliny | [Instrukcja](glosy/README.md), [Jeden-komputer.html](glosy/Jeden-komputer.html), `glosy/START.bat`. Pilot, cztery postacie, wbudowane kwestie, własny tekst i nagrania, tryb Kreskówka. | Wersja do dzisiejszych prób. Odtwarzanie odbywa się na jednym komputerze. Nie ma jeszcze kota. |
| Stacje w sieci | `glosy/START-SIEC.bat`, `glosy/glosy.py`, `glosy/index.html`, `glosy/Maskotki.html`. Komputer pośredniczy między pilotem a stacjami w prywatnym Wi-Fi. | Testowane w izolowanych profilach przeglądarki. Użytkownik napotkał przekroczenie czasu połączenia. Nie potwierdzono pracy na kilku telefonach. To sterowanie dźwiękiem, a nie pełny multiplayer. |

**Ważne przy dalszej budowie.** Prototyp Androida używa klucza zapisu `dolina-1` i indeksów 0–3 dla dotychczasowych stworzeń. Zachowaj ich kolejność do czasu sprawdzonej migracji. Dodanie kota do symulatora głosów nie odblokuje go w grze. Kod dziennej jagody nie jest rejestrem fizycznych przedmiotów. Mapa krajobrazu jest ilustracją. Starsze dokumenty potraktuj jako szczegóły, a rozbieżności rozstrzygaj w aktualnym kodzie i z rodziną.

## 4. Nowa bohaterka • kotka Nela, zwana Panią Nyan

**Propozycja do odegrania na głos.** Nela jest maleńką kurierką ogromnych przesyłek. Ma za duży granatowy beret, jedno ucho na wierzchu, a drugie zawsze gdzieś pod spodem. Wąsiki układają się w strzałki. Zamiast pieczątki używa łapki. Na każdą ważną okazję ma odświętne pudełko. Na zwykłe okazje też.

**Jej sekret.** Potrafi usłyszeć, do kogo tęskni zagubiona rzecz. Nie słyszy tylko własnej zgubionej czapki, bo ma ją na głowie. Bardzo chce, żeby choć raz ktoś przysłał list do niej. To ostatni odcinek pierwszej kociej historii.

**Jej żart.** Każde pudełko musi zbadać od środka. Nieważne, że właśnie usiłuje je dostarczyć. Dzieci mogą wołać „Kontrola kartonu!”, a ona na chwilę znika z ekranu. Po trzecim razie z pudełka wystaje już tylko malutka tabliczka „Zajęte”.

**Jej kocie „nyan”.** Rozmawia zwyczajnie. Kiedy jest szczególnie dumna, zaskoczona lub próbuje coś ukryć, na końcu zdania wymyka jej się krótkie, melodyjne „nyan!”. Czasem robi to dziecko za nią. Rozegraj trzy próby i pozwól dzieciom wybrać.

| Wariant | Kwestia do wypowiedzenia | Osobny gest albo dźwięk |
|---|---|---|
| Nyan | „Przesyłka doręczona osobiście!” | Jasne, krótkie „nian!” jak radosna końcówka słowa |
| Mruczka | „To najwygodniejsza poszlaka, na jakiej siedziałam.” | Dwa miękkie pomruki i przymknięcie oczu |
| Dziecko dubbinguje | „Na mocy pieczęci i czterech łap ogłaszam…” | Nela nadstawia ucho. Dzieci wymyślają końcówkę. Dorosły zalicza gestem |

Alternatywne imiona do rodzinnego głosowania to **Mru**, **Pusia Pudełkowska** i **Kluska**. Najważniejsze, żeby dziecku łatwo było ją zawołać. Nela może dostać imię wpisane przez rodzinę bez nagrywania głosu dziecka.

### Pula kwestii na pierwszą sesję

| Kiedy | Nela mówi |
|---|---|
| Pierwsze spotkanie | „Dzień dobry. Czy to wy zamawialiście kota? Bo ja zamawiałam pudełko.” |
| Skan jabłka | „Ładne. Okrągłe. A co się stanie, jak je lekko popchnę łapką?” |
| Pełny plecak | „Zrobiłam miejsce. Wyjęłam siebie.” |
| Ktoś długo myśli | „Mam teorię. Jeszcze nie wiem jaką. Pomyślimy razem?” |
| Druga próba | „O, to już wiemy, które drzwi prowadzą do szafy. Ważne odkrycie.” |
| Zabrakło zwoju | „Została rolka po zwoju. Nadaje się na lunetę!” |
| Dzieci odnalazły trop | „Zgadza się! Właśnie miałam wam to podpowiedzieć. Za chwilkę. Po drzemce.” |
| Potrzebuje ciszy | „Teraz nasłuchujemy. Wąsy do przodu.” |
| Powrót po przerwie | „Pamiętasz ten karton? Właśnie skończyłam sprawdzać drugi róg.” |
| Po otrzymaniu listu | „Do mnie? Naprawdę? To… przeczytajcie jeszcze raz, dobrze?” |

### Kocia opieka i rozwój

- **Kociak pocztowy** uczy się rozpoznawać symbole. Po pierwszej dostarczonej przesyłce dostaje torbę z filcu.
- **Listonoszka chmur** wyrasta z zadań, w których gracz pomógł innym. Raz na wyprawę przynosi zapomnianą wskazówkę. W walce dostarcza tarczę koledze.
- **Detektywka wąsatka** wyrasta z rozwiązywania zagadek. Potrafi wykluczyć jeden fałszywy trop. W walce odkrywa zapowiadany ruch przeciwnika.
- Dziecko samo potwierdza wybór drogi. Późniejsza misja pozwala nauczyć się drugiej specjalności. Żadnego zamykania dostępu do ulubionej kotki dlatego, że ktoś inny wybrał ją pierwszy. Wspólna Nela może prowadzić fabułę, a gracze adoptują różne kociaki z pocztowej rodziny.

## 5. Komedia drużynowa

Każdy bohater ma inny powód, żeby być śmieszny. Po samym zdaniu dziecko powinno móc zgadnąć, kto się odezwał.

| Postać | Jak rozumie świat | Mały odruch | Próbka dialogu |
|---|---|---|---|
| Sowa Mądruś | Nadaje zwykłym sprawom rangę odkrycia naukowego | Poprawia nieistniejące okulary, ciche pohukiwanie | „Po długich badaniach stwierdzam, że ktoś siedzi na mapie. Nelu?” |
| Smok Iskierka | Chce być groźna, ale od emocji robi się malutka | Czkawka i obłoczek dymu | „Mogę podpalić pochodnię! Albo… mogę ją potrzymać, gdy będziecie zapalać.” |
| Wilczek Lunek | Ma doskonały słuch i boi się własnego echa | Uszy drgają w różne strony | „Ktoś za mną idzie. Stop. Też stanął. Ojej, to mój ogon.” |
| Golem Kamyk | Rozumie polecenia zbyt dosłownie i potrzebuje czasu | Dwa kamienne stuknięcia | „Kazaliście mi pilnować czasu. Uciekły mi dwie minuty.” |
| Kotka Nela | Wszystko mierzy tym, czy da się w tym zamieszkać | Unosi ogon jak znak zapytania, czasem „nyan” | „Ta skrzynia jest pusta. Zaraz naprawię.” |

**Trzy krótkie scenki do wypróbowania przy stole**

**Mapa.** Sowa pyta „Gdzie jest północ?”. Nela odpowiada „Pod moją lewą łapką”. Sowa prosi „A południe?”. Nela wzdycha „Naprawdę muszę wstać?”. Dzieci przesuwają kartonową łapkę. Pod nią czeka kolejna wskazówka.

**Smoczy szept.** Iskierka szepcze „Umiem już ryczeć w tajemnicy”. Słychać cichy pisk. Kamyk po długiej pauzie mówi „Bardzo się przestraszyłem. W tajemnicy”. Dzieci wymyślają najcichszy ryk świata.

**Żart, który wraca pod koniec wyprawy.** Na starcie Nela mówi „Nie siedzę w pudełku. Jestem w pracy”. W finale dzieci zaglądają do pustego pudełka. Zza niego odzywa się Kamyk „Jestem w pracy”. Pierwszy raz w życiu się uśmiecha.

### Jak pisać kwestie

1. Najpierw proste polecenie albo jasna sytuacja. Po żarcie dziecko nadal musi wiedzieć, co robić. Przyciskiem „Co teraz?” można usłyszeć tylko zadanie.
2. Krótki żart może zamienić się w gest, zagadkę albo odkrycie. Kiedy dziecko odpowiada, postać robi miejsce na odpowiedź. Brak limitu czasu.
3. Nie powtarzaj puenty przy kolejnych próbach. Zapisuj ostatnie dowcipy danej postaci. Na powtórkę daj konkretny trop. Wzruszająca scena może pozostać bez żartu.
4. Motywy i odgłosy dobieraj do emocji. W pilotażu wypróbuj „nyan” raz na kilka wypowiedzi. Dodaj przełącznik „rzadko / często / tylko dzieci / wyłącz”. Niech sam wybór będzie zabawą, np. „Ile kota w kocie?”.
5. Trzymaj się autorskich postaci. Z inspiracji anime bierz rytm, przesadną mimikę i kontrast między wielką deklaracją a drobną wpadką.

## 6. Reżyseria głosu i zachowanie dotychczasowych poprawek

**Obserwacje z testów.** Wbudowane polskie głosy wystarczają do prób. Rodzina lepiej oceniła głosy online. Syntetyczne odgłosy przed kwestią zostały dobrze przyjęte. Lektor czytający dodatkowo „Hu, hu!” brzmiał dziwnie. W nagraniu testowym słychać też dłuższe przerwy między zdaniami. Nie publikować prywatnych nagrań testowych ani nie używać ich do trenowania głosów.

**Propozycja dla Neli.** Zakończenie powinno brzmieć jak koci akcent tej samej wypowiedzi. Przetestować krótki klip zagrany przez dorosłego bezpośrednio po zdaniu, półśpiewne „nian” wypowiedziane w ramach jednego nagrania oraz odpowiedź na żywo z sali. Najbardziej naturalny może okazać się jeden aktorski dubel. W takim przypadku oznacz, że końcówka już jest w pliku. Nie doklejaj jej ponownie.

Przykład przyszłych danych sceny. Ten format nie jest wdrożonym protokołem.

```json
{
  "id": "poczta.paczka.01",
  "speaker": "nela",
  "emotion": "proud",
  "speech": "Przesyłka doręczona osobiście!",
  "caption": "Przesyłka doręczona osobiście! Nyan!",
  "before": null,
  "after": "cat_nyan_short",
  "recordingIncludesAfter": false,
  "gesture": "tail_question",
  "repeatHint": "Połóż list na poduszce z łapką."
}
```

- **Tekst i dźwięk.** Do TTS wysyłaj tylko pole mówione. Podpis może pokazać „nyan”, miauknięcie albo zdarzenie osobie niedosłyszącej. Także podpis działa bez lektora.
- **Rytm.** Domyślnie jeden odgłos na kwestię. Dla Neli najczęściej końcówka, dla Sowy najczęściej wstęp. Odtwarzaj końcówkę po faktycznym zakończeniu głosu. Stop i zmiana postaci usuwają wszelkie oczekujące dźwięki. Nie wywołuj odgłosu po przerwanym zdaniu.
- **Porównanie.** Ta sama kwestia, ten sam poziom głośności, trzy wersje. Zapamiętaj wybór dorosłego. Zapytaj dzieci „Kto to mówi?” i „Co mamy teraz zrobić?”. Nie podsuwaj oceny.
- **W przyszłości.** W pracowni przygotować zatwierdzone kwestie, klipy emocji i odgłosy do odtwarzania offline. Głośne tła przyciszać pod dialogiem. AI może podsunąć wariant żartu, a Sędzia rozstrzyga wynik i nagrodę. Nigdy nie czekamy na model, żeby zakończyć turę.

## 7. Pierwsza kocia minikampania • Poczta pod Wąsem

**Do próby jeszcze przed pisaniem kodu.** Jeden prowadzący, dwoje dzieci lub jedno dziecko i pomocnik, 10–15 minut. Przygotuj duży pusty karton z pokrywką położoną obok, papierowe uszy, kopertę, kartki z łapką i piórem, trzy duże rysunki paczek oraz ołówek. Dorosły mówi głosem Neli zza pudełka. Dzieci wkładają do środka tylko rekwizyty. Nie zamykaj w kartonie ludzi, zwierząt ani telefonu.

| Scena | Co robią dzieci bez ekranu | Zmiana w historii i pomoc |
|---|---|---|
| 1. Paczka, która mruczy | Pierwsze dziecko wymyśla pukanie, drugie odpowiada takim samym rytmem. Karton odpowiada trzecim, błędnym rytmem. | Dzieci poprawiają dorosłego. Zza kartonu wychodzą uszy. W razie trudności wystarczą dwa stuknięcia lub dwa gesty. |
| 2. Kontrola kartonu | Kurier opisuje obrazek bez pokazywania. Detektyw dopasowuje paczkę do łapki albo pióra. Potem zamiana. | Ostatnia koperta nie ma znaku. Na odwrocie jest wąs. Gdy brakuje pomysłu, Nela pyta „Czyj to wąs i dlaczego łaskocze mnie w nos?”. |
| 3. Urząd zaginionych głosów | Jedno dziecko gra Sowę, drugie tłumacza. Sowa może tylko pokazać skrzydłami, gdzie leży ołówek. | Karta mowy zwierząt pozwala zadać jedno pytanie po ludzku. Bez karty prowadzący pokazuje kierunek. |
| 4. List do listonoszki | Dzieci rysują na kopercie portret adresatki. Jedno doręcza, drugie robi dźwięk pocztowego dzwonka. | Nela pierwszy raz otrzymuje własny list. Chce wiedzieć, jak dzieci nazwą pocztę. Ich nazwa wraca przy następnym spotkaniu. |

**Finał do wyboru.** Jeśli dzieci chcą żartować, Nela dyktuje adres zwrotny „Pudełko numer dwa, piętro pierwsze, zaraz nad pudełkiem numer jeden”. Jeśli okazują jej czułość, pozwól jej tylko zamruczeć. Nagrodą jest pieczątka na kartce, pierwszy znaczek przyjaźni i prawo do zaprojektowania kolejnej przesyłki.

**Dalsze odcinki.** „Złodziej lewych skarpet” zostawia wskazówki do układania w pary. „Kot, który bał się ogórka” odkrywa, że sam narysował potwora na odwrocie mapy. „Wielki strajk pudeł” wymaga zapakowania paczek w plecaku 5 × 4. „Poczta dla wczoraj” wykorzystuje rozmowę z dawnym listonoszem. „Tajemnica piątego mruczenia” rozwiązuje się, gdy dzieci zauważą, że jedno mruczenie pochodzi od Golema.

## 8. Jak składamy całą grę

### Pętla rodzinnej wyprawy

1. Dorosły wybiera szkic domu, ogród lub przygotowaną trasę spaceru. Ustawia bezpieczne miejsca i wykluczenia, układa sceny, przypisuje rekwizyty, testuje przebieg. W pracowni może przesłuchać wszystkie kwestie.
2. Dziecko wybiera portret. Mapa przywraca ostatni potwierdzony etap, plecak i towarzysza. Krótka wiadomość przypomina, co wydarzyło się ostatnio.
3. Dzieci słyszą zaproszenie. Jedno odszukuje znak, inne rozpoznaje rytm lub wymienia się poszlaką. Dorosły trzyma telefon. Na jednym komputerze kliknięcie symuluje przyłożenie przedmiotu, przybycie na miejsce i sygnały czujników.
4. Zdobycz trafia do plecaka. Łatwiejszy wariant pomaga obrócić przedmiot. Rzeczy fabularne mają bezpieczną kieszeń. Gra nie pozwala zużyć ostatniego klucza do finału w przypadkowym miejscu.
5. Spotkanie z chowańcem odbywa się na postoju. Spokojny gest, wspólny rytm, karmienie. Na początku ilustracja 2D. Później aparat do symboli, kolorów i fragmentów mozaiki, następnie ewentualne AR po sprawdzeniu zgodności telefonu. Bez aparatu też da się ukończyć każdą scenę.
6. Zapis nagrody oraz krótkiego wspomnienia. Po zakończeniu dorosły dostaje listę rekwizytów do zebrania. Po przerwie nie ma kary ani powtarzania odebranych nagród.

### Zasady świata, których warto pilnować od początku

| Temat | Proponowana zasada | Próba na jednym PC |
|---|---|---|
| Przedmioty | Osobny identyfikator egzemplarza i typ przedmiotu. Świat → plecak → rezerwacja albo użycie. Skan podczas podglądu niczego nie zużywa. | Dwukrotnie zeskanuj to samo jabłko. Podnieś drugie o takim samym wyglądzie. Nakarm pupila i odśwież. Ma zostać jedno. |
| Wspólna misja | Każdy ma własny wkład. Osoba, która skończyła wcześniej, może przygotować finał. MG może przekazać rolę nieobecnej osoby. | Otwórz dwa symulowane profile. Jedna osoba znika w połowie. Sprawdź zastępstwo i powrót. |
| Wymiana | Obie strony widzą oferty i zatwierdzają. Zmiana zeruje zgody. Sędzia przenosi obie rzeczy jednocześnie. | Zmień ofertę po pierwszej zgodzie. Rozłącz gracza przed i po zatwierdzeniu. Nie może zniknąć ani powielić się żaden przedmiot. |
| Towarzysze | Indywidualne imię, wygląd, talent i historia. W grupie najpierw proponuj różne gatunki. Wspólni bohaterowie fabularni mogą odwiedzać każdego. | Dwoje dzieci chce kociaka. Każde wybiera inną cechę i widzi odmienny sposób pomocy w tej samej scenie. |
| Głośniki | Każda stacja ma rolę, kolejkę i możliwość przerwania. Na PC jedna wypowiedź naraz. W terenie rozdziel stacje, które się słyszą. | Zmień rolę w połowie wypowiedzi. Sprawdź, czy stare miauknięcie nie pojawi się po głosie Smoka. |
| Lokalizacja | Miejsca wyznacza dorosły. Fikcyjne ścieżki pozostają w bezpiecznym obszarze. Gdy GPS jest niepewny, wskazówka opisuje znak. | Wyłącz pozycję. Sprawdź, czy dorosły może zaliczyć stację bez GPS i czy domowy wariant pozostaje grywalny. |

**Docelowa architektura.** Zdarzenia z symulatora, NFC, telefonu i Pilota MG trafiają do jednego Sędziego danej sesji. Sędzia sprawdza reguły i zapisuje wynik. Narrator, ekran i stacje głosowe dostają gotowy rezultat. W przyszłej grze sieciowej gospodarz potwierdza własność. Każda akcja ma swój identyfikator, wersję stanu i wynik do bezpiecznego powtórzenia. Na dziś Python i JavaScript to odrębne implementacje. Przed łączeniem uzgodnić wspólny model zdarzeń, zapisów i migracji.

**Prywatność i teren.** Prywatna sesja rodzinna, pseudonimy i portrety. Brak publicznego śledzenia dzieci. Domyślnie nie zapisujemy trasy, obrazu ani głosu. Wyraźny wybór dorosłego przed usługą online. W każdej misji wariant bez czujnika, bez pośpiechu i z prawem do odmowy. Symboliczny most na podłodze, symboliczne drzwi, żadnych wypraw za dźwiękiem poza obszar wyznaczony przez opiekuna.

## 9. Kolejność proponowanych prac

Poniższa kolejność jest propozycją do akceptacji. Teraz pozostajemy przy punkcie 0.

| Krok | Mały rezultat | Po czym poznamy, że działa |
|---|---|---|
| 0. Burza mózgów | Przeczytać w domu scenkę z kartonem. Wybrać imię kotki i jeden sposób zakończenia kwestii. | Dzieci pamiętają żart i potrafią powiedzieć, co robić dalej. |
| 1. Kocia próba dźwięku | Dopiero po zgodzie dodać piątą rolę do symulatora PC. Cztery stacje mogą pozostać. Trzy warianty końcówki oraz cisza. | Jedna kwestia, najwyżej jeden odgłos. Stop, Powtórz, przełączenie roli i własne nagranie działają. Zachowane poprzednie postacie. |
| 2. Jeden pełny rozdział | „Poczta pod Wąsem” na jednym komputerze, dwa portrety, symulowane rekwizyty, zapis. | Wznowienie w każdej scenie, przejście solo i w parze, brak podwójnego prezentu. |
| 3. Pracownia | Dorosły przestawia stacje, zmienia dialogi, wybiera głosy i testuje scenariusz. | Da się przenieść całą przygodę z ogrodu do pokoju bez zmian w kodzie. |
| 4. Android i przedmioty | Sprawdzić drogę aktualizacji 0.1 do 0.2, następnie profile i odczyt konkretnego rekwizytu. | Na OnePlusie pozostają stare zapasy. Jedno prawdziwe jabłko daje się znaleźć i wykorzystać dokładnie raz. |
| 5. Kooperacja sieciowa | Najpierw dwa okna testowe, potem dwa urządzenia, wymiana, synchronizacja i powrót po przerwie. | Dwie osoby próbują zabrać ten sam przedmiot. Stan końcowy jest zgodny. |
| 6. Teren i kamera | Stylizowana mapa, głos w kieszeni, rodzinne punkty, rozpoznawanie znaków i opcjonalne AR. | Trasa działa też przy braku zasięgu, GPS i zgody na kamerę. |
| 7. Rozwój świata | Kocia rodzina, więcej gatunków, ewolucje, kooperacyjne walki, edukacja, magiczna plansza jako kolejny moduł. | Każdy dodatek przechodzi własną mikropróbę na PC i da się go wyłączyć. |

## 10. Notatka warsztatowa dla kolejnego wykonawcy

- Pracuj w repozytorium wskazanym na początku. Przed edycją sprawdź gałąź, stan zmian i aktualne pliki. Nie wykonuj automatycznego resetu. W katalogu głównym istnieje starszy `PLAN.md`. Zachowaj go.
- Testy głosów to `python glosy/test_pc.py` i `python glosy/test_glosy.py`. Wymagają Playwright i Chrome. Większość sprawdzeń automatyzuje kolejkę i symuluje lektora. To nie jest odsłuch. Prawdziwy głos na komputerze rodziny działał podczas nagrania, chociaż próba bez okna zgłaszała błąd.
- Test plecaka to `node android/pack.test.cjs`. Test `python android/check.py` czyta zasoby ze zbudowanego APK. Nie potwierdza zachowania fizycznych czujników. Przed nowym APK sprawdź ciągłość podpisu i zachowaj zapis. Nigdy nie dodawaj klucza podpisującego do repozytorium.
- Po przyszłej zmianie źródeł pamiętaj o zgodności paczki `glosy/Glosy-Doliny.zip` i samodzielnych wydań HTML. Nie podmieniaj działającego instalatora bez weryfikacji. Raportuj oddzielnie wersję źródeł, wersję paczki i wyniki na urządzeniu.
- Po każdej sesji uzupełnij ten plik o decyzje, faktycznie zmienione pliki, testy, pozostałe niewiadome oraz jeden najbliższy krok. Nie zmieniaj propozycji w decyzje bez ustalenia z rodziną.

## 11. Kampanie na żywo • ustalenia rodziny i projekt pracowni

**Aktualny kierunek.** Rodzina chce tworzyć na mapie własne kampanie, lokacje, postacie poboczne i misje. Wrogów można pokonać, nikogo się nie zabija. Chcemy dużo pomagania z wyczuwalnym morałem i równie pełnoprawne przygody dla samego śmiechu. Inspiracją z fabularnych RPG są akty, swoboda wyboru, obóz, więzi z drużyną i powracające skutki decyzji. Poniższe nazwy, reguły i scenariusze są propozycją do wypróbowania. Nie zostały jeszcze zaprogramowane.

### Odkrycie, które pozwala zagrać nawet w małym mieszkaniu

**Świat ma dwie mapy.** Na pierwszej dorosły zaznacza miejsca, do których da się bezpiecznie dojść. Na drugiej dzieci odkrywają krainy i drogi między nimi. Dorosły łączy je jak reżyser obsadzający tę samą scenę w kilku rolach. Kartonowe okno w kuchni rano jest kasą biletową, po odwróceniu dekoracji staje się wejściem do podziemnego archiwum. Aplikacja pamięta, że to dwa różne miejsca w opowieści.

Na początku przygody każde dziecko dostaje fragment papierowej mapy. Gdy grupa otwiera nową drogę, dorosły wręcza jej naklejkę do wklejenia między regionami. Po całej kampanii zostaje duża, autorska mapa rodziny. Można ją rozwinąć przy stole i opowiedzieć całą historię bez ekranu.

### Jak dorosły buduje kampanię

| Widok pracowni | Co robi prowadzący | Co przygotowuje aplikacja |
|---|---|---|
| 1. Moje miejsca | Wybiera szkic domu, podwórko lub spacer. Nadaje punktom własne nazwy, dodaje opis dojścia, granice i wariant na deszcz. | Prywatną mapę terenu. Może działać bez GPS. |
| 2. Atlas świata | Kładzie na mapie miasta, gaje, domy, polany i wnętrza. Łączy drogi sznurkiem na ekranie. Do każdego miejsca przypina fizyczne stanowisko i dekorację. | Mapę dzieci z mgłą zakrywającą nieodkryte miejsca. Rysunkowe skróty pokazują połączenia fabularne. O dojściu decyduje dorosły. |
| 3. Mieszkańcy | Naciska „Dodaj postać”, wybiera portret, głos, rolę dla dorosłego lub maskotkę. Określa, gdzie postać bywa rano, po zadaniu i wieczorem. | Kartę aktora z kwestią powitalną, pragnieniem, sekretem i reakcjami na wcześniejsze decyzje. |
| 4. Przygody | Na mieszkańca lub lokację przeciąga misję. Może użyć szablonu, skopiować starą albo napisać nową. Dodaje wymagane rzeczy, role dzieci, alternatywy, podpowiedzi i nagrody. | Czytelną ścieżkę „kiedy → co robimy → co się zmieni”. Można dopiąć scenę do ogniska nawet dwa dni później. |
| 5. Kalendarz | Grupuje sceny w dni i akty. Wybiera, które sprawy czekają, a które zmienią się po odpoczynku. Oznacza zadania poboczne i sekretne. | Krótką zapowiedź konsekwencji odpoczynku i listę dekoracji do zamiany poza wzrokiem dzieci. |
| 6. Obsada i próba | Podaje liczbę dzieci, dorosłych i dostępnych urządzeń. Symuluje odmowę, zgubione jabłko, deszcz, wcześniejszy koniec i powrót następnego dnia. | Listę ustawienia stanowisk, kartki dla aktorów, zapasowe wskazówki i ostrzeżenia o sprzecznościach. |
| 7. Prowadzenie | Odsłania lokację, uruchamia głos, zatwierdza twórcze rozwiązanie, zatrzymuje sesję lub przenosi scenę pod dach. | Oddzielny widok dzieci i prywatną ściągę MG. Po finale lista rekwizytów do zebrania i kronika świata. |

**Ważna funkcja edytora.** Przycisk „Dzieci zrobiły coś, czego nie przewidziałem”. Prowadzący wybiera najbliższy skutek albo dopisuje własny fakt. Przykład: dzieci nie naprawiły dzwonu ani nie zwołały chóru, tylko nauczyły mieszkańców migać chorągiewkami. MG zaznacza „miasto umie się porozumieć”, dopisuje „język chorągiewek” i od tej chwili taki znak może otworzyć bramę. Żadna aplikacja nie powinna karać dziecka za lepszy pomysł niż scenarzysta.

### Karta nowego mieszkańca • wzór do skopiowania

- **Imię, sylwetka, rekwizyt.** Pani Szpulka, borsucza krawcowa. Dorosły zakłada papierową miarkę jak szalik. Zdejmuje ją, kiedy wychodzi z roli.
- **Czego chce?** Uszyć płaszcz dla kogoś, kogo nigdy nie widziała.
- **Co ukrywa?** Nie umie czytać listu z zamówieniem i wstydzi się przyznać.
- **Co dzieci zauważą?** Trzyma kartkę do góry nogami. Zapytana o rozmiar odpowiada „Bardzo wtorek”.
- **Co może zaoferować?** Naprawia torby, szyje proporzec, zna tajne przejście przez garderobę.
- **Jak ją zagrać?** Dorosły, kartonowa postać z nagraniem lub list w kopercie. Na widok dużych rzeczy mierzy je w kotach. Nela kwestionuje wyniki.
- **Gdzie wróci?** Na targu rano, przy ognisku po uzyskaniu pomocy, w finale z gotowym płaszczem. Jeśli jej nie spotkano, można znaleźć jej warsztat po napisach końcowych.

### Karta misji • „Płaszcz dla wiatru”

**Początek.** Wystarczy spotkać Szpulkę lub znaleźć list z fragmentem materiału. Misja jest poboczna. Działa na jednym stole.

**Dwa zadania.** Pierwsze dziecko pokazuje ruchem rzeczy narysowane w liście. Drugie układa z papieru części płaszcza dla kogoś, kto nie ma rąk. Dzieci mogą też poprosić Szpulkę, żeby opowiedziała, co rozumie z zamówienia.

**Zaskoczenie.** Zamawiającym jest wiatr. Każdy pomysł, który pozwala mu poruszyć materiałem, może zadziałać. Szalik, chorągiewka, kieszeń na podmuch albo latający rękaw. Wystarczy pomachać kartką przy papierowym modelu.

**Dwa echa.** Jeśli dzieci pomogły przeczytać list, następnego dnia Szpulka prowadzi tablicę obrazkowych ogłoszeń dostępną dla wszystkich. Jeśli zbudowały model, w finale wiatr pokazuje nim kierunek parady. Można uzyskać oba skutki. Bez wykonania misji pochód nadal się odbędzie.

**Sens dla dorosłego.** Zauważyć, kiedy ktoś potrzebuje pomocy, i zapytać, jakiej. Nie ogłaszać na koniec lekcji. Pozwolić dzieciom odkryć zmianę na ulicy.

### Co sprawdza próba kampanii przed wyjściem

- Czy można dojść do finału bez każdego pojedynczego zadania oznaczonego jako opcjonalne?
- Czy po odmowie wymiany, pominięciu postaci i użyciu mikstury wcześniej istnieje zapasowa droga?
- Czy dwie drużyny nie potrzebują w tej samej chwili jednej osoby, tej samej maskotki albo tego samego rekwizytu?
- Czy pierwsze dziecko nie rozwiąże całej misji, zanim drugie dostanie cokolwiek do zrobienia?
- Czy jest droga do obozu, gdy kończy się czas, zabraknie internetu, pada deszcz albo dziecko chce zrobić przerwę?
- Czy po zmianie dekoracji dzieci rozpoznają miejsce i dowiedzą się, skąd nastąpiła zmiana?

## 12. Kampania do rozegrania • „Kto ukradł jutro?”

**Otwarcie.** W Mieście Stu Dzwonków jest już trzeci raz ten sam wtorek. Środowa dostawa bułek nigdy nie przyjeżdża. Nela zarobiła trzy razy, bo codziennie doręcza ten sam list. Jest jedyną osobą, która nie widzi problemu.

**Sekret dla dorosłego.** Borsuk Tymek, młody zegarmistrz, zatrzymał mechanizm, bo w środę jego przyjaciółka Jaskółka odlatuje. Chciał przedłużyć ostatni dzień. Nakręcane budziki wymknęły się spod kontroli i zabierają mieszkańcom wszystko, co kojarzy się z jutrem. Drużyna musi je powstrzymać. Zrozumienie Tymka pozwala mu pomóc, a naprawa szkód wciąż pozostaje jego zadaniem.

### Jedna scenografia, kilka krain

| Miejsce w opowieści | Podwórko / dom | Co szykuje dorosły | Jak miejsce żyje |
|---|---|---|---|
| Rynek Stu Dzwonków | Stół ogrodowy / stół kuchenny | Obrus, szyld, papierowe monety, woreczek listów | Co powrót nowa gazeta z wydarzeniami wywołanymi przez dzieci. Sprzedawca wymienia plotkę za dowcip. |
| Gaj Szeptów | Drzewo / zielona chusta na oparciu krzesła | Trzy koperty z obrazkami liści i kartonowa Sowa | Bez mikstury zwierzęta mówią gestami, po niej można zadać im po jednym pytaniu. |
| Port Latających Listów | Ławka / parapet oglądany z podłogi | Pudełko pocztowe i papierowe ptaki | Dzieci wysyłają listy do postaci. Odpowiedzi wracają podczas następnego spotkania. |
| Archiwum Wczoraj | Altana / regał z książkami | Odwrócony szyld targu, latarka skierowana na papier, stare bilety | Zwój rozmowy z duchami odtwarza wspomnienie świadka. Młodsze dzieci mogą porozmawiać z pamiętającym wszystko kapeluszem. |
| Wieża Zegara | Ściana tarasu / karton na stole | Tarcza z ruchomymi wskazówkami, trzy duże koła z tektury | Każde pokonane zabezpieczenie pozwala obrócić jedno koło. Dzieci widzą, ile zostało. |
| Obóz | Koc i poduszki / ten sam koc w salonie | Papierowe płomyki i lampka LED, torba wspomnień | Każda uratowana lub zaprzyjaźniona postać może zostawić tu drobiazg. Obóz rośnie z każdym aktem. |

### Akt I • Miasto, które się powtarza

**Dzień 1. Trzy śniadania.** Dorosły jako piekarz trzy razy powtarza tę samą krótką scenę. Za pierwszym razem podaje papierową bułkę, za drugim razem bułka ma pieczątkę wtorku, za trzecim jeden z budzików próbuje ją zabrać. Dzieci mogą przerwać pętlę, zmieniając choć jedną rzecz w scenie. Piekarz jest zachwycony. „Od trzech dni próbuję powiedzieć coś innego! Kalafior!”

Dwie drogi do tropu. Jedna grupa odtwarza z pamięci brakujące szczegóły na straganie, druga uczy się języka ptaków w porcie. Każda może osobno odkryć, że środa została wysłana do Gaju. Obie razem poznają adres nadawcy.

**Ognisko.** Z jednej koperty wypada bilet „W jedną stronę”. Nela próbuje skasować go zębami. Dzieci wybierają, czy rano odwiedzą port, czy gaj. Dorosły przekłada odpowiedni szyld. Miasto zostaje dostępne do powrotu.

### Akt II • Gaj, który zapomniał piosenki

**Dzień 2. Dwie ścieżki.** Tropiciele układają trasę ptaków z kart. Słuchacze dowiadują się, że budziki wykradły ostatnią nutę pożegnalnej melodii. Grupy łączą wyniki. Jedno dziecko może wykonać obie role z dorosłym. W Gaju działają trzy próby poboczne z tabeli niżej, dobrane do energii dzieci.

**Starcie z Kapitanem Pobudką.** Trzy nakręcane budziki nadają rozkazy. Jeden reaguje na przeciwny rytm, drugi na ruch w zwolnionym tempie, trzeci na absolutnie niedorzeczną kołysankę. Dzieci mogą też przekonać Kapitana, że dostał polecenie „pilnować jutra”, a jutro właśnie zaginęło. Pokonany Kapitan wydaje drużynie przepustkę. Jeśli został przekonany, w finale sam odwróci uwagę ostatniego strażnika.

**Ognisko.** Wieczorem Jaskółka zdradza, że musi odlecieć. Prosi o pomoc w pożegnaniu z Tymkiem. Grupa może napisać list, wymyślić melodię na powitanie po powrocie albo zostawić wiadomość, której bohaterowie jeszcze nie poznają.

### Akt III • Wieża i pierwszy poranek

**Dzień 3. Co zrobimy z jutrem?** Drużyna dociera do wieży. Można wejść przez główną bramę z przepustką, wejść przez warsztat dzięki Szpulce albo rozwiązać zagadkę dwóch świadków przy archiwum. Wystarczy jedna droga. Pod koniec każde dziecko obraca element zegara, pokazuje znak lub wypowiada słowo.

**Trzy równorzędne zakończenia i miejsce na czwarte**

- **Poczta na odległość.** Dzieci zakładają trasę między Tymkiem i Jaskółką. W następnej kampanii może przyjść list z nieznanej wyspy.
- **Święto powrotów.** Mieszkańcy wymyślają nowy dzień w kalendarzu. Drużyna sama ustala nazwę i najśmieszniejszy zwyczaj.
- **Drużyna naprawcza.** Tymek oddaje narzędzia poszkodowanym i razem naprawiają targ. W następnej przygodzie rynek ma pracownię wynalazków.
- **Własny finał dzieci.** MG pyta „Co teraz stanie się z rzeczami, które budziki zabrały?”. Dzieci dopowiadają rozwiązanie. Prowadzący zapisuje je na odwrocie tarczy zegara.

**Ostatnia scena.** Nazajutrz piekarz wreszcie mówi „Dzień dobry, dziś środa!”. Nela przybiega z workiem. „Mam trzysta zaległych listów. Czy ktoś umie z powrotem zrobić wtorek?”

### Jak dorosły może to udźwignąć

- **Jeden dorosły.** Zmienia kapelusz i głos przy dzieciach. Dopóki ma na głowie sitko z papieru, jest zegarmistrzem. Po zdjęciu jest prowadzącym. Gdy musi grać rozmowę dwóch postaci, druga odpowiada z wcześniej przygotowanej kartki lub nagrania.
- **Dwoje dorosłych.** Pierwsze prowadzi grupę, drugie odgrywa mieszkańców i podmienia dekorację po przejściu dzieci. Ustalają znak dłoni na powtórzenie kwestii i znak na przerwę.
- **Większa rodzina.** Każdy dorosły dostaje jedną kopertę. W środku tylko cel postaci, zdanie na wejście, sekret, dwa dopuszczalne rozwiązania i rzecz, którą ma oddać. Nikt nie musi znać całego scenariusza.
- **Próba w 20 minut.** Jedno powtarzające się śniadanie, Kapitan Pobudka, skrócone ognisko i finał z listem. Wszystko na jednym stole, bez przebierania i elektroniki.

## 13. Ognisko, odpoczynek i pokonywanie przeciwników

### Przy ognisku • rytuał na koniec każdego dnia

Rozłóż na kocu trzy papierowe polana z ikonami ucha, serca i księżyca. Każde dziecko może dołożyć polano do papierowego ogniska. Lampka LED w środku daje nastrój bez prawdziwego ognia. Dziecko może pominąć swoją kolej.

1. **Ucho • kto przyszedł?** Dorosły wyjmuje przedmiot ze skrzynki obozowej. Igła z kartonu oznacza Szpulkę, pióro Jaskółkę. Tylko jedna krótka wizyta na wieczór. Pozostałe czekają w poczcie.
2. **Serce • chwila z towarzyszem.** Można nakarmić pupila, pogadać, załatać mu torbę lub zaprosić do namiotu. Cicha scena jest równie dobra jak żart. Nela zadaje pytanie „Czy ty też czasem nie chcesz, żeby jutro już było jutro?”.
3. **Księżyc • wspólna decyzja.** Drużyna układa na mapie znacznik następnej wyprawy. Prowadzący pokazuje, co zmieni się rano. Gracze mogą cofnąć wybór przed zatwierdzeniem.
4. **Sen.** Odnawiają się talenty i energia. Do kroniki trafiają wybrana droga, zmiany mieszkańców i kolejne zadanie. Po wznowieniu jedno zdanie przypomnienia. Dzieci mogą kontynuować tego samego dnia albo po tygodniu.

**Dwa osobne przyciski.** „Zapisz i przerwij” kończy sesję w dowolnej chwili bez przesunięcia czasu świata. „Śpimy do rana” uruchamia konsekwencje fabularne po potwierdzeniu. Jeżeli sprzedawca rano odpływa, dorosły i dzieci usłyszą to wcześniej. Zabrany przez niego ważny przedmiot trafia do poczty. Nie ma utraty postępów za pójście spać o prawdziwej porze.

### Jak wygrać starcie

Przeciwnik ma widoczny **cel** i od jednego do trzech symboli przeszkód. Dzieci wiedzą, co próbują powstrzymać. Zdejmują symbole dzięki pomysłom, kartom i działaniom w świecie. Obok każdego symbolu prowadzący ma prostą podpowiedź do pokazania bez czytania. Kiedy zniknie ostatni, przeciwnik przerywa działanie, ucieka, zostawiając łup na miejscu, oddaje rzecz albo prosi o rozejm. Dzieci mogą mu pomóc, ale nie mają obowiązku się z nim zaprzyjaźnić.

| Wróg i jego cel | Wygrana sprytem | Wygrana działaniem | Co później |
|---|---|---|---|
| Król Kleks zakleja mapę plamami | Dopasować plamom nowe znaczenia i stworzyć legendę | Zdjąć papierowe plamy, odgadując spod nich symbole | Oddaje mapę. Może malować szyldy, jeśli mieszkańcy go zaproszą |
| Chmura Focha chce odwołać paradę | Zorganizować paradę parasoli z papieru | Ułożyć z kart podmuchów drogę chmury nad ogród | Mieszkańcy zakładają ogród lub teatr cieni pod parasolem |
| Rycerz Rzep przyczepia się do cudzych skarbów | Wykazać, że przyczepił do siebie też rachunek za wszystko | Zdejmować rzepy z planszy w kolejności z zagadki | Przedmioty wracają do właścicieli, rycerz może odejść |
| Smok Niedokończonych Zdań kradnie końcówki | Dopowiedzieć trzy własne zakończenia, z którymi nie potrafi się spierać | Dobrać obrazki do niedokończonych podpowiedzi | Oddaje słowa. Przez resztę dnia mówi wyłącznie początki dowcipów |

Drużyna może wycofać się do obozu. Po nieudanej próbie wróg odsłania sekret, zmienia regułę na łatwiejszą albo pojawia się pomocnik. Nie odbieramy zdobytego pupila ani pamiątki. Pojedynek ruchowy rozgrywamy gestami, kartami i rekwizytami na stole.

## 14. Dwadzieścia cztery nowe przygody poboczne

Numery 31–54 uzupełniają [pierwsze 30 kart](android/koncepcja/Misje.md). Do pierwszej próby wybierz jedną historię i jeden wygłup. Mieszkańców można przenosić między kampaniami.

### A. Pomagamy i widzimy, co się zmieniło

Kolumna z sensem jest dla prowadzącego. Nie trzeba pytać dziecka o morał. Wystarczy, że następnego dnia spotka bohatera w nowej sytuacji.

| Nr i zleceniodawca | Co robimy naprawdę | Co wraca do gry • sens dla dorosłego |
|---|---|---|
| 31. Piekarz Bez Reszty | O sześć bułek proszą trzy różne rodziny. Dzieci mogą dopytać o liczbę osób, podzielić papierowe bułki lub zorganizować drugie pieczenie. | Piekarz prosi rodziny o własne zamówienia. Sprawiedliwość może wymagać wysłuchania potrzeb. |
| 32. Żółw spóźniony na start | Zorganizować wyścig, w którym meta może się poruszać. Żółw sam wybiera swój sposób uczestnictwa. | Na paradzie prowadzi orkiestrę we własnym tempie. Włączanie kogoś do zabawy za jego zgodą. |
| 33. Orkiestra Nietoperza | Dyrygent zgubił słuchawki i nie słyszy dzwonków. Dzieci wymyślają gesty do startu, pauzy i finału. | W mieście pojawia się teatr gestów. Zmiana zasad dla różnych potrzeb. |
| 34. Kret i zburzony tunel | Ustawić kartoniki drogi, wysłuchać budowniczego i właścicielki ogródka. Znaleźć przejście bez niszczenia rysunków roślin. | Na mapę trafia prawdziwy skrót narysowany przez dzieci. Szukanie kompromisu. |
| 35. Dwie wersje kałuży | Połączyć dwa obrazki. Na jednym widać łapę przewracającą wiadro, na drugim tę samą łapę odsuwającą je od gniazda. | Gazeta prostuje plotkę. Warto poznać kontekst przed osądem. |
| 36. Biblioteka zgubionych końców | Wysłuchać początku historii starszej sąsiadki. Każde dziecko dokłada jedno zakończenie, a sąsiadka wybiera, którego dziś potrzebuje. | Jej opowieść wraca przy następnym ognisku. Słuchanie i szacunek dla wyboru. |
| 37. Niedźwiedź odmawia przytulania | Znaleźć gest powitania wygodny dla obu stron. Zagrajcie też sytuację, w której ktoś zmienia zdanie. | Niedźwiedź powtarza ustalony gest przy kolejnej wizycie. Granice i zgoda. |
| 38. Wiewiórka pożyczyła cały targ | Dopasować trzy przedmioty do opisów właścicieli. Jeden opis jest niepełny, więc trzeba zapytać. | Powstaje wypożyczalnia z obrazkowymi kwitami. Odpowiedzialność za cudze rzeczy. |
| 39. Lisek, który podarł proporzec | Pomóc liskowi przyznać, co zrobił, i zaproponować dwie naprawy. Właściciel wybiera wzór łatki. | Łatka staje się godłem drużyny. Naprawianie szkód po błędzie. |
| 40. Ogród jednego koloru | Każdy dostaje odmienny zestaw kart. Razem układają rabatę, którą rozpoznaje się również po kształcie i fakturze. | Pszczelarz oznacza nowe ule figurami. Projektowanie z myślą o innych. |
| 41. Mała latarnia bardzo się boi | Zapytać, czego potrzebuje. Dzieci mogą ustawić papierowe gwiazdy albo posiedzieć obok. Nie trzeba robić ciemności. | Latarnia zostawia dzieciom gwiazdkę na trudniejszy dzień. Towarzyszenie zamiast przymuszania. |
| 42. Książę od pierwszego miejsca | Przygotować order dla kogoś, kto zrobił coś ważnego poza sceną. Trzeba opisać konkretny czyn gestem lub rysunkiem. | W kronice pojawiają się też osoby, które przygotowały zabawę. Zauważanie niewidocznej pracy. |

### B. Czysty absurd • żadnego morału, żadnego sprawdzianu

| Nr i nazwa | Co uruchamia dorosły | Jak mogą zaszaleć dzieci |
|---|---|---|
| 43. Urząd Nadawania Imion Ziemniakom | Wyciąga z koperty portret bardzo dostojnego kartofla. | Wymyślają mu imię, absurdalny tytuł i sposób witania się. Od tej pory NPC oficjalnie się na niego powołują. |
| 44. Niewidzialna orkiestra zupy | Udaje kucharza, który musi usłyszeć, czy pomidorowa już gra. | Jedno jest bulgoczącą zupą, drugie skrzypiącą pokrywką. Dyrygent nagle zamawia rosół w stylu operowym. |
| 45. Inspekcja kocich kartonów | Nela ocenia każdy karton w jednostkach „miau na metr”. | Dzieci pokazują kartonowej kotce hotel z pudełek. Nela wybiera pudełko po hotelu. |
| 46. Golem ma czkawkę w zwolnionym tempie | Dorosły zaczyna jedno ogromne „hi…”. | Grupa zdąży odegrać cały poranek, zanim padnie „…k!”. Potem zamiana. |
| 47. Reklama dziury w skarpecie | Sprzedawca pokazuje narysowaną dziurę jako wynalazek roku. | Dzieci nagrywają na niby reklamę. Dorosły gra zachwyconego klienta i próbuje kupić dwie dziury bez skarpety. |
| 48. Winda do piwnicy na chmurze | Kartonowe przyciski prowadzą na piętra „pikle”, „wczoraj” i „do góry brzuchem”. | Po każdym naciśnięciu wszyscy grają mieszkańców nowego piętra. Kabiną jest zwykły kawałek dywanu. |
| 49. Zastępstwo za echo | Głos z jaskini składa podanie o urlop. | Dzieci są echem, któremu wolno zmieniać ostatnie słowo. „Gdzie jest skarb?” wraca jako „Gdzie jest karp?”. |
| 50. Turniej groźnych min dla naleśników | Dorosły podnosi papierowy naleśnik z dorysowanym wąsem. | Wymyślają minę tak groźną, że naleśnik sam się zwija. Naleśnik prosi o bis. |
| 51. Bal królów obrusów | Herold przedstawia każdego jako władcę zupełnie zwyczajnego przedmiotu. | Każdy wymyśla taniec swojej rzeczy. Na środku sali spotykają się obrażona łyżeczka i zmęczona serwetka. |
| 52. Pociąg, który odjechał bez siebie | Konduktor sprzedaje bilety na stacje narysowane przez dzieci. | Pasażerowie imitują odgłosy pociągu, ale na stacji okazuje się, że prowadzący jest wciąż kioskiem. |
| 53. Awaria tłumacza smoków | Iskierka mówi wyłącznie „bu”, za każdym razem z inną emocją. | Tłumacz wygłasza przesadnie długi przekład, a Smok kończy krótkim „nie”. |
| 54. Proces kanapki | Sędzia poważnie pyta „Kto ugryzł księżyc?”. Na stole leży papierowy rogalik. | Dzieci bronią rogalika lub wzywają na świadka ser. Wyrok to obowiązkowa zmiana nazwy Księżyca. |

## 15. Najbliższa sesja projektowa i przekazanie

**Najnowsza decyzja o priorytecie.** Zanim zaczniemy kolejne funkcje głosu, dopracujmy projektowanie kampanii na mapie. Rozdział 9 zachowuje wcześniejszy plan techniczny. Dzisiejszy etap nadal jest burzą mózgów. Edytor, nowi mieszkańcy, walka bez zabijania i ognisko są projektem.

**Najmniejsza przyszła makieta do uzgodnienia.** Jeden ekran dla dorosłego. Po lewej szkic z trzema stanowiskami. Po prawej karta miejsca z przyciskami „Dodaj mieszkańca”, „Dodaj misję”, „Połącz z innym miejscem” i „Co po odpoczynku?”. Na dole oś dwóch dni oraz przełącznik „Zobacz oczami dzieci”. Celem próby jest samodzielne dodanie Szpulki, przypisanie jej do kuchni, zagranie misji z płaszczem, odpoczynek i zauważenie chorągiewki na mapie kolejnego dnia. W drugiej próbie pomijamy krawcową. Finał pozostaje dostępny.

**Co przekazać kolejnej osobie.** Księga 1.1 rozszerza wyłącznie dokumentację. Nie zmieniono gry, instalatora, głosów ani poprzedniej makiety. Nie przeprowadzono jeszcze opisanej kampanii z rodziną. Pierwsze pytanie do rozstrzygnięcia przy stole brzmi „Który przedmiot z dzisiejszej zabawy chcielibyście znaleźć w obozie jutro?”. Od tej odpowiedzi warto zacząć projekt pamięci świata.

## 16. Dzień budowniczych • dzieci są współautorami świata

**Kierunek od rodziny.** Dorosły ustala na komputerze położenie lokacji, bohaterów, postaci pobocznych i wydarzeń. Dzieci mają własną zabawę w budowanie miejsc, a potem odkrywają w nich niespodzianki. Chcemy także charakterystycznych broni i różnych sposobów rozwijania bohaterów. Poniżej jedna propozycja do rodzinnej próby. Wszystkie liczby są robocze.

### Dzieci wiedzą, jak coś działa. Nie wiedzą, komu się jutro przyda

Nela przynosi zlecenie z pieczęcią miasta. „Potrzebujemy latarni. Statki uparcie parkują w piekarni”. Dzieci budują ją z kartonu. Jedno projektuje obrotowe okienko, drugie wymyśla kod błysków. Ustalają, że dwa krótkie błyski znaczą „wróć do domu”. Wujek wpisuje kod do pracowni. Przed snem dzieci podpisują dzieło i umieszczają je w porcie.

Nazajutrz latarnia sama odpowiada dwoma błyskami. Z pudełka dobiega głos. „Przepraszam. To gdzie dokładnie jest ten dom?”. W środku zamieszkała maleńka zagubiona gwiazda. Po raz pierwszy w tej kampanii to dorosły musi poprosić dzieci, żeby nauczyły go korzystać z ich wynalazku.

**Obietnica prowadzącego.** To, co dzieci ustaliły o działaniu budowli, pozostaje prawdą. Niespodziankę dopisujemy obok. Jeśli wymyślą zamiast błysków obracane uszy, gwiazda odpowie ruchem uszu. Nie unieważniamy pomysłu, który nie pasuje do wcześniejszego scenariusza.

### Trzy widoki na komputerze

| Widok | Co widać i kto decyduje | Co można wynieść od komputera |
|---|---|---|
| **Stół budowniczych** • wspólny | Dzieci wybierają szyld, nazwę, kształt, jeden ruchomy element i jedną zdolność. Mogą narysować portret mieszkańca, zostawić ślad łapki albo nagrać okrzyk na żywo podczas zabawy. | Jedna karta zlecenia z obrazkami, bez sekretów. Papierowa tabliczka z nazwami twórców lub ich symbolami. |
| **Za kulisami** • dorosły | Umieszcza na planie punkty startowe drużyn, mieszkańców i patrol przeciwnika. Każdej lokacji przypina sekret, moment ujawnienia, wskazówkę awaryjną i rekwizyt do podłożenia. | Prywatna lista przygotowań w kolejności przejścia i koperty z numerami dla pomocników. |
| **Wyprawa** • dzieci | Odkryte miejsca, znajome znaki, zapamiętane funkcje budowli i aktualne wydarzenia. Po odkryciu można dopisać nowy fakt do kroniki. | Mapa świata z naklejkami i karty rzeczy, których dzieci nauczyły się o danym miejscu. |

**Ochrona niespodzianek.** Na wspólnym komputerze dorosły kończy przygotowania przy dzieciach na neutralnej stronie „Ratusz otwarty”. Wchodzenie za kulisy wymaga działania dorosłego. Wydruk dzieci, nazwy plików, automatycznie czytane podpisy, podgląd kolejnego dnia i ikonki nie zdradzają sekretu. W grze sieciowej klient dziecka otrzymuje dopiero ujawnione treści. Do próby papierowej wystarczą dwie koperty z różnymi symbolami. Gdy ktoś przypadkiem pozna sekret, może zostać jego aktorem, a MG podmienia tylko ostatni zwrot.

### Przepis na wspólne popołudnie

1. **Rada miasta, około 5 minut.** Dorosły proponuje dwa problemy widoczne na mapie. „Do portu nic nie trafia” albo „Na targ wiecznie pada”. Dzieci wybierają, co zbudują. Drugie zlecenie zostaje na później.
2. **Warsztat, 20–40 minut według ochoty.** Konstruktor robi ruchomy element, ilustrator projektuje znaki, wynalazca wymyśla moc, aktor odgrywa test. Przy dwóch osobach zamieńcie się zadaniami w połowie. Dorosły przygotowuje wcześniej wycięte elementy. Wystarczą papier, pudełko i kredki.
3. **Odbiór techniczny, 5 minut.** Dzieci demonstrują działanie jednej osobie bez tłumaczenia słowami. Jeśli potrafi je powtórzyć, dostają wspólną pieczęć. Nela odbiera budowlę, osobiście sprawdzając, czy w środku mieści się kot.
4. **Zmiana dekoracji.** Wystarczy odwrócić szyld, wsunąć kopertę lub położyć przy wejściu ślad. Przy jednym dorosłym użyj przygotowanego wcześniej zamkniętego pakietu „Otwórz po pierwszym śnie”. Nie trzeba odsyłać dzieci bez opieki.
5. **Powrót do własnego dzieła.** Najpierw niech ktoś w świecie użyje go zgodnie z przeznaczeniem. Potem przychodzi niespodzianka. Przy kolejnym ognisku dzieci wybierają jedną rozbudowę albo zostawiają wszystko po staremu.

### Osiem zleceń z ratusza

| Dzieci budują | Namacalna czynność i publiczna moc | Sekret dorosłego | Co zmienia się w starciu |
|---|---|---|---|
| Latarnia dla zagubionych | Obracają papierową przesłonę i nadają kod powrotu | W środku zasnęła gwiazda, która szuka nieba | Wskazuje drogę wyjścia jednemu zagubionemu przeciwnikowi |
| Poczta Neli | Sortują przesyłki do kieszonek według znaków | Przychodzi przesyłka zaadresowana do wczorajszego dnia | Przekazuje kartę sojusznikowi przez zamkniętą drogę |
| Most na dwóch korbach | Zsuwają dwie połówki papierowej drogi | Most boi się wysokości i prosi, żeby podczas przeprawy dzieci opowiadały mu o naleśnikach | Łączy dwa rejony na jedną rundę |
| Młyn odwrotnych wiatrów | Przekręcają tekturowe łopatki w lewo albo w prawo | Po odwróceniu kierunku wracają słowa, których nikt nie zdążył powiedzieć | Przesuwa chmurę na sąsiednie pole |
| Hotel dla malutkich smoków | Dobierają do pokoi tabliczki „ciepło”, „cicho”, „dużo miejsca” | Największy gość to przezroczysta bańka, która chrapie | Daje schronienie jednej przestraszonej postaci |
| Teatr cieni | Wycinają z pomocą dorosłego sylwetki i wystawiają przedstawienie | Jeden cień odgrywa scenę z przyszłości o jeden ruch za wcześnie | Pokazuje następną sztuczkę bossa |
| Kuźnia pod Kocim Wąsem | Składają na stole broń z papierowej rękojeści i znaku mocy | Kowal zdradza, że jego najlepszy miecz był kiedyś łyżką | Pozwala raz zamienić runę broni w trakcie potyczki |
| Ratusz z dzwonkiem | Ustalają własny sygnał zwołania rady | Na wezwanie odpowiada miasto maleńkich ludzi pod stołem | Przywołuje jednego wcześniej poznanego mieszkańca do pomocy |

Budowla zostaje na papierowej mapie nawet po rozłożeniu kartonu. Zachowujemy jej nazwę, znak, projektantów, opis działania, odkryte fakty i małą kartę zastępczą. Dziecko może zabrać budynek do domu. Kartę zastępczą da się wykorzystać podczas następnej sesji.

### Przykład ustawienia bohatera w edytorze

Dorosły przeciąga ikonę strażniczki Toli na rynek. Zaznacza, że rano pilnuje bramy, po otwarciu portu odwiedza latarnię, a po zmroku trafia do obozu. Dzieci mogą ją spotkać w każdym z tych miejsc. Prywatna notatka brzmi „Tola wie, że gwiazda kicha przed każdym błyskiem”. Jeśli ominą Tolę, przy latarni znajdą malutką chusteczkę. Edytor powinien ostrzec, kiedy ostatnia wskazówka jest przypisana postaci, która już wyjechała.

## 17. Zbrojownia • dlaczego chcę grać właśnie tym bohaterem?

**Najważniejsza decyzja gracza brzmi „Co potrafię zrobić, czego wczoraj nie umiałem?”.** Broń ma nazwę, sylwetkę, jedną prostą akcję i szczególny trik. Sprzęt zmienia sposób rozwiązywania problemów. Te same przedmioty mają zastosowanie w walce i podczas pomagania mieszkańcom.

Wszystkie bronie to fantastyczne **karty, symbole i ruchy pionków na stole**. Dzieci nie uderzają się, nie strzelają pociskami i nie celują w ludzi. W terenie po dojściu do oznaczonego miejsca prowadzący rozkłada małą planszę na kocu.

### Karta bohatera dla siedmiolatka

Na kartce są cztery duże miejsca na obrazki. Dziecko może je ułożyć bez czytania. Przy pierwszej walce odkrywamy tylko broń i pupila, reszta czeka pod papierowymi klapkami.

| Miejsce | Wybór | Kiedy działa |
|---|---|---|
| Dłoń | Jedna broń, np. Miecz Przecinka | Podstawowa akcja co turę |
| Serce | Jeden talent, np. Opiekun | Gdy nastąpi sytuacja pokazana na karcie |
| Kieszeń | Jeden amulet lub runa | Zmienia sposób działania akcji albo daje jednorazową sztuczkę |
| Łapka | Jeden towarzysz | Jeden wybrany moment w starciu. Po użyciu odwracamy kartę na stronę drzemki |

Zwoje, mikstury i owoce pochodzą z plecaka. W podstawowym wariancie użycie przedmiotu zajmuje akcję. Nie ma sumowania kilkunastu premii. Zmiana wyposażenia przy ognisku jest bezpłatna. Pierwszą zdobycz warto dać na próbę przed wyborem. Prowadzący mówi „Sprawdź ją w tej scenie, potem zdecydujesz”.

### Osiem broni z własnymi historiami

| Broń | Co można zrobić | Poza starciem | Jak ją zdobyć |
|---|---|---|---|
| **Miecz Przecinka** | Wsuń kartę przecinka między dwie czynności wroga. Druga czeka do następnej rundy. Tej samej czynności nie da się opóźniać ponownie. | Rozdziela dwa sklejone zaklęcia albo wyrazy w liście | Pomóż bibliotekarce rozplątać zdanie, które nie ma końca |
| **Łuk Powracającej Gwiazdy** | Połóż gwiazdkę na dowolnym odkrytym celu. Na początku następnej tury wraca, aktywując po drodze jeden przygotowany przełącznik. | Dostarcza wiadomość na drugi brzeg | Pomóż gwieździe w latarni znaleźć konstelację |
| **Młot Jednego Dzwonu** | Odwróć sąsiadujące karty z takim samym znakiem jednym uderzeniem w stół palcem | Naprawia mechanizm, gdy dzieci odnajdą pasującą parę | Uzgodnij rytm dwóch skłóconych kowali |
| **Wachlarz Drugiego Podmuchu** | Przesuń chmurę o jedno pole albo obróć strzałkę mechanizmu | Napędza papierowy młyn i odsłania znak pod liściem | Uszyj płaszcz dla wiatru ze Szpulką |
| **Tarcza Zgubionych Odbić** | Przechwyć wymierzoną w przedmiot sztuczkę i skieruj ją na lustro lub pusty przełącznik | Pozwala czytać odbite napisy za pomocą kartki z odwróconym wzorem | Oddaj cieniowi jego właściciela |
| **Lutnia Fałszywej Nuty** | Powtórz rytm przeciwnika z jedną celową zmianą. Zamiast działać, przeciwnik próbuje cię poprawić. Raz na dany rytm. | Budzi drzemiące melodie i tłumaczy język ptaków | Zagraj w orkiestrze Nietoperza |
| **Różdżka Kredowej Drogi** | Dorysuj zmywalnym znakiem jedno połączenie między sąsiednimi strefami na karcie planszy do końca rundy | Tworzy przejście dla mieszkańca zablokowanego na mapie | Znajdź bezpieczny wariant tunelu Kreta |
| **Rękawica Ostatniej Łapki** | Podnieś żeton z sąsiedniego pola i połóż na swoim lub przekaż partnerowi. Nie zabieraj nic z cudzej ręki. | Wyciąga z kartonowej szczeliny zapomniane listy | Nela dostaje paczkę z rękawiczkami. Jedna jak zwykle zginęła |

### Talenty, amulety i chowańce

- **Tropiciel** przed pierwszą rundą ogląda jedną zakrytą kartę terenu. **Opiekun** raz na starcie może zasłonić sojusznika zamiast siebie. **Majster** raz na starcie uruchamia przełącznik zaraz po jego naprawieniu. **Figlarz** przy pierwszym udanym odwróceniu uwagi przesuwa jeden rekwizyt o pole.
- **Runa Echa** raz na starcie powtarza podstawowy efekt broni na drugim legalnym celu. Nie powtarza innych premii. **Bursztyn Podróżnika** raz przed akcją przenosi własny pionek o dodatkową strefę. **Klamra Kieszeni** pozwala raz użyć owocu bez wydawania akcji. **Guzik Powrotu** raz przywraca usunięty przez przeciwnika żeton na poprzednie miejsce.
- **Nela** podmienia miejscami dwa małe rekwizyty na planszy. **Lunek** pokazuje, który ślad prowadzi do celu. **Iskierka** rozgrzewa zamarznięty mechanizm. **Kamyk** przytrzymuje jedno zamykające się przejście. **Mądruś** pozwala podejrzeć kolejną intencję wroga. Każdy odpoczywa po swojej sztuczce do końca starcia.
- **Jedno ograniczenie dla dorosłego.** Tylko podstawowa akcja wywołuje dodatkową premię sprzętu. Premia nie uruchamia następnej premii. Jeśli dwie karty chcą zareagować na to samo zdarzenie, gracz wybiera jedną i zachowuje drugą.

### Pięć przykładowych zestawów, czyli buildów

| Zestaw | Broń + talent + dodatek + towarzysz | Moment, na który czeka gracz | Kiedy potrzebuje drużyny |
|---|---|---|---|
| **Kocia złodziejka sekund** | Miecz Przecinka, Figlarz, Guzik Powrotu, Nela | Boss zabiera klucz i zamyka bramę. Opóźniam zamknięcie, a Nela zamienia klucz z papierową rybką. | Ktoś musi otworzyć przejście, zanim minie dodatkowa runda |
| **Gwiezdny kurier** | Łuk, Tropiciel, Bursztyn, Lunek | Odkrywam boczną drogę i układam powrót gwiazdki tak, żeby odblokowała windę | Partner przygotowuje przełącznik przed powrotem gwiazdy |
| **Muzyk zamieszania** | Lutnia, Figlarz, Runa Echa, Mądruś | Dwa budziki jednocześnie próbują poprawić mój celowo fałszywy koncert | Ktoś w tym czasie przestawia koła zegara |
| **Strażniczka mostu** | Tarcza, Opiekun, Klamra Kieszeni, Kamyk | Zasłaniam przyjaciela, a Kamyk zostawia most otwarty dla ostatniego gościa | Partner sprowadza zagubionego mieszkańca |
| **Kowal burzy** | Młot, Majster, Runa Echa, Iskierka | Iskierka rozmraża koło. Młot naprawia parę, a ja wybieram, czy natychmiast uruchomić mechanizm, czy naprawić kolejne koło | Ktoś musi wcześniej dopasować symbole |

**Co może urosnąć razem z bohaterem?** Po dwóch różnych przygodach z ulubioną bronią gracz proponuje jej imię i wybiera jedną z dwóch modyfikacji. Przykładowo Miecz Przecinka staje się Mieczem Pytajnika, który ujawnia intencję przed wyborem, albo Mieczem Wykrzyknika, który pozwala raz zadziałać przed przeciwnikiem. Na papierową kartę nakładamy nową końcówkę. Oryginał zachowujemy, żeby przy ognisku dało się wrócić do poprzedniego pomysłu.

## 18. Pierwsze starcie do rozegrania • „Admirał Ciemnooki kradnie światło”

Scena poboczna w porcie z pierwszego aktu „Kto ukradł jutro?”. Można ją rozegrać samodzielnie po Dniu Budowniczych. Dla próby wystarczy dwoje dzieci lub dziecko i pomocnik, dorosły w roli Admirała oraz około kwadransa.

**Co jest na stole?** Narysuj trzy strefy w jednej linii. Po lewej **Molo** z zamkniętym schowkiem i kluczem leżącym na wierzchu, pośrodku **Rynek** z ruchomym lustrem, po prawej **Latarnia** z dwoma wolnymi okienkami. W schowku leży pierwsze światełko. Drugie jest pod chmurą na Rynku. Postaw po jednym pionku na Molo i na Rynku. Przygotuj trzy kartki z zamiarami przeciwnika, kartę z rysunkiem okularów, dwa żółte krążki i papierowy statek. Prawdziwej lampy nie potrzeba.

**Wejście przeciwnika.** Prowadzący zakłada kapelusz z gazety. „Rekwiruję wszystkie światła. I ten kawałek żółtego sera na wszelki wypadek”. Po każdym napotkanym błysku zasłania oczy. To uczciwa wskazówka dla dzieci.

**Co naprawdę robi Admirał?** Światło odbija się od krzywo ustawionego lustra prosto w oczy jego załodze. Zamiast poprosić o pomoc, zabiera lampy. Bohaterowie muszą powstrzymać kradzież i doprowadzić statek do portu. Nawet przy ugodzie Admirał oddaje wszystko, co zabrał.

### Runda w czterech krokach

1. **Wróg zapowiada zamiar.** Połóż odkrytą kartę z obrazkiem. Wszyscy mogą o nią zapytać. Na początku kolejnej rundy pokaż też ewentualny zaległy efekt z poprzedniej.
2. **Narada.** Dzieci wybierają kolejność. Każde może przejść do sąsiedniej strefy i wykonać jedną akcję. Wolno zostać na miejscu. W dowolnej kolejności ruch i akcja, ale bez dzielenia ruchu. Towarzysz pomaga raz na starcie poza akcją. Współgracz nie podejmuje decyzji za właściciela pionka.
3. **Działanie w świecie.** Przesuń kartę, otwórz pudełko, obróć lustro albo wykonaj gest. Jeśli dzieci wymyślą coś innego, dorosły porównuje skutek z jedną zwykłą akcją i mówi, co się uda. Gdy plan wymaga dwóch osób, każda musi mieć własny ruch lub zadanie.
4. **Wróg realizuje najpierw zaległy, potem bieżący zamiar**, o ile nie został powstrzymany i ma legalny cel. Następnie nowa runda. Jeśli dzieci już osiągnęły cel, od razu zagraj finał.

**Zwykłe akcje dostępne zawsze.** Na Molo użyj klucza ze swojej strefy, żeby otworzyć schowek i od razu wziąć jego światło. Na Rynku odsuń chmurę i weź drugie światło albo przekręć lustro ku wodzie. Każde światło można nieść przy pionku. Przy Latarni włóż niesione światło do okienka. Gdy przejście jest zamknięte, można najpierw użyć akcji bronią otwierającą drogę, a potem przejść. W dowolnym miejscu można porozmawiać z Admirałem, pilnować jednego przedmiotu w swojej strefie do końca rundy lub przekazać rzecz osobie w tej samej strefie. Potrzebny klucz, jeśli przełożony, można podnieść i przynieść zwykłą akcją. Włożone światło jest bezpieczne.

### Karty przeciwnika

| Runda | Co zapowiada Admirał | Jak dzieci mogą odpowiedzieć |
|---|---|---|
| 1. Wielka konfiskata | „Zabieram klucz, a potem zamykam przejście z Rynku do Latarni!” Nieużyty i niepilnowany klucz trafia na Rynek. Droga zamyka się na następną rundę. | Użyć klucza od razu, opóźnić zamknięcie Mieczem, przygotować obejście kredą lub poprosić Kamyka o pomoc |
| 2. Apsik! | „Zdmuchnę chmurę razem z tym, co pod nią!” Jeśli światło nadal jest pod chmurą, oba elementy przesuwają się na Molo. | Zabrać światło, osłonić je, odwrócić wiatr. Jeśli już odleciało, na Molo można je odkryć tak samo jak na Rynku |
| 3. Ostatni błysk | „Odwrócę lustro w stronę miasta!” Jeśli lustra nikt nie pilnuje, wraca do pozycji początkowej. | Obrócić je wcześniej i pokazać Admirałowi rozwiązanie, przypilnować go lub zająć się okienkami |

Po trzeciej rundzie Admirał ma dość biegania w za dużych kaloszach. Siada, zdejmuje kapelusz i pyta „Może ja po prostu źle widzę?”. Drogi otwierają się, konflikt można dokończyć bez presji. Prowadzący pozwala dzieciom przymierzyć papierowe okulary do kartonowej postaci.

### Trzy sposoby zwycięstwa

- **Sprzęt i współpraca.** Umieść dwa światła w okienkach. Admirał traci możliwość ich zabrania, a dzieci kierują lustro na wodę, by bezpiecznie sprowadzić statek.
- **Odkrycie słabości.** Jedno dziecko pyta, czemu Admirał zasłania oczy. Drugie poprawia lustro. Gdy odpowiedź jest znana i lustro jest obrócone, Admirał oddaje lampy i własnoręcznie pomaga uruchomić port. Kolejność dowolna.
- **Wynalazek dzieci.** Zdobądźcie jedno światełko i umieśćcie je w latarni. Jedno dziecko nadaje ustalony podczas budowy sygnał, drugie jako załoga odpowiada tym samym rytmem i wprowadza papierowy statek do portu. Mówimy, że błysk był skierowany na wodę. Wariant dla latarni z uszami działa ruchem uszu. Nie trzeba udawać, że dzieci wcześniej wybrały kod, jeśli go nie ustalały.

### Papierowe sprawdzenie reguł • przykłady, nie wyniki testów z dziećmi

**Bez ekwipunku.** W pierwszej rundzie osoba na Molo bierze światło i przechodzi na Rynek. Druga bierze światło na Rynku i przechodzi do Latarni. Droga zamyka się po ich akcjach. W drugiej rundzie osoba przy Latarni wkłada światło, partner przy lustrze kieruje je na wodę. Po otwarciu drogi w trzeciej rundzie partner dociera do Latarni i wkłada drugie światło. Gotowe przed działaniem wroga.

**Z Kamykiem.** Pierwsza runda wygląda podobnie. Kamyk przytrzymuje przejście. W drugiej rundzie obie osoby mogą już włożyć światła. Pokaż dziecku, co zyskało dzięki własnemu wyborowi, np. wręcz mu rysunek suchego listu uratowanego przed „Apsikiem”.

**Bez walki.** Jedna osoba pyta, druga obraca lustro. To może skończyć scenę w pierwszej rundzie. Pozwól na to. Jeśli dzieci chcą jeszcze pokombinować, Admirał proponuje dobrowolne wyzwanie „Czy sprowadzicie drugi statek, używając tylko jednego światła?”.

**Gdy jedno dziecko ma dużo więcej doświadczenia.** Jedno widzi położenie przedmiotów, drugie ma prywatną kartę zamiaru Admirała i może pokazać ją gestem. Co rundę zamiana. Młodsze dziecko też ma informację, o którą warto je zapytać.

**Nagroda z historią.** Admirał oferuje wspólny wybór między Łukiem Powracającej Gwiazdy a lustrzaną tarczą. Drugi przedmiot zostaje w porcie do odblokowania kolejnym zadaniem. Każde dziecko dostaje też własną naklejkę wynalazcy. Przy ognisku Nela czyta list od załogi. Na odwrocie znajduje się rachunek za ser.

## 19. Co dalej przekazać Kiro lub Claude’owi

**Stan 1.2.** Rozdziały 16–18 rozwijają projekt z rozdziałów 11–15. Wspólne budowanie, ukryte sceny, wyposażenie, talenty i reguły starcia są pomysłami. Nie zmieniono kodu, plików instalacyjnych, poprzednich makiet ani zapisów. Przykładowe przebiegi to analiza na papierze. Rodzina jeszcze ich nie rozegrała.

**Najmniejsza przyszła próba po zgodzie na budowę.** Na jednym komputerze dorosły umieszcza port i dwa pionki, dzieci projektują własny znak latarni we wspólnym widoku, a MG podłącza ukrytą odpowiedź. Po przełączeniu na widok graczy sprawdzamy, czy sekret nie wycieka. Rozgrywamy tę samą scenę raz bez sprzętu, raz z Kamykiem, raz z nowym pomysłem dzieci. Po zapisie i wznowieniu latarnia zachowuje nazwę, działanie i ujawnione sekrety. Nie zaczynamy od budowania wszystkich ośmiu broni.

**Trzy pytania po próbie.** „Co zrobiliście sami, co potem naprawdę zadziałało?”, „Której rzeczy chcielibyście spróbować następnym razem?” oraz „Co was zaskoczyło?”. Jeśli dzieci wymienią własną konstrukcję, jedną broń i choć jedną niespodziankę, warto rozwijać ten kierunek.

## 20. Aktualny stan • Port Gwiazd i Poczta Kuzynów

**To jest punkt wznowienia po zgodzie na budowę.** Ograniczenia z wcześniejszych etapów burzy mózgów opisują poprzednie wersje. Celem jest całościowa próba gry na komputerze. Aplikacje mobilne planujemy po sprawdzeniu tego etapu z rodziną.

### Działa na PC

- [Port-Gwiazd.zip](pc/Port-Gwiazd.zip) zawiera samodzielny rozdział, START.bat i instrukcję. Można również pobrać sam [Port-Gwiazd.html](pc/Port-Gwiazd.html). Otwiera się lokalnie bez serwera. To osobny rozdział z własnym zapisem, bez ingerencji w starszą kampanię, Androida i studio głosów.
- Pracownia jednego portu, trzy ruchome punkty, ustawianie startu dwojga bohaterów, postać poboczna z zadaniem i konsekwencją, prywatny podgląd sekretu za umowną zasłoną PORT. Dzieci nazywają latarnię, dobierają barwę i sygnał. Można budować także z pudełka.
- Bez broni lub z Mieczem Przecinka i Tarczą Odbić. Pomocnicy Nela i Kamyk. Kolejność tur jest stała. Admirała można pokonać przez odzyskanie świateł, rozmowę i obrócenie lustra lub sygnał dzieci. Dorosły może zaakceptować inną drogę. Ognisko, wybór pamiątki, poranek i kronika. Automatyczny zapis lokalny oraz eksport i import JSON. To nie jest jeszcze pełna wieloaktowa kampania ani swobodny kreator dowolnych światów.
- Opcjonalny lektor przeglądarkowy. Dźwięk zależy od urządzenia. Obecny rozdział nie łączy się ze stacjami głosowymi, NFC ani AR.

### Poczta Kuzynów • razem mimo odległości

Pozwól dzieciom zrobić coś dla siebie nawzajem bez prywatnych kont, telefonów i konieczności spotkania się online o konkretnej godzinie. Podstawowa jednostka kontaktu to współautorstwo. Jedna grupa zaczyna dzieło. Druga je kończy. Obie mogą odtworzyć efekt przy swoim stole. Przy kolejnym spotkaniu można porównać, jak każda wyobrażała sobie ten sam opis.

1. Na komputerze rodzica wybierz „Poczta Kuzynów”, a potem muzykę, rysowanie, wynalazki lub przyrodę. Wykonajcie pierwszą część zabawy i wybierzcie jeden z trzech motywów.
2. Rodzic przekaże 7 cyfr drugiemu dorosłemu własnym kanałem. W klasie nauczyciel przekaże kartkę innej grupie. Ten sam komputer wystarczy do przeprowadzenia obu połówek po kolei.
3. Druga grupa wpisuje kod w tej samej wersji gry, odgrywa motyw i tworzy własne zakończenie. Wybiera jeden z trzech życzliwych zwrotów. Dorosły przekazuje odpowiedź złożoną z 9 cyfr.
4. Pierwsza grupa wpisuje odpowiedź na swoim stanowisku. W albumach zostaje wspólny opis. Kod nie niesie zdjęcia, rysunku, nagrania, imienia ani swobodnej wiadomości. Wysłanie kodu jest zadaniem dorosłego. Aplikacja nie wysyła go przez sieć. Nie udostępniaj kopii zapisu ani prywatnych danych.
5. Oddzielny magazyn poczty jest lokalny dla danego pliku i przeglądarki. Nie jest częścią eksportu świata. Maksymalnie 100 wpisów w każdej sekcji. Liczba kontrolna wykrywa pojedynczą pomyłkę cyfry. Kody nie uwierzytelniają nadawcy, mogą być ponownie użyte i nie są globalnie unikalne. Służą rodzinie lub jednej nadzorowanej grupie.

### Szkolny wariant do wypróbowania

Dwie grupy przy stolikach, kilka kartek, jeden komputer nauczyciela. Każda dostaje z góry inną rolę. W drugiej rundzie zamiana. Nauczyciel rozdziela zaproszenia bez publicznego wybierania, kto z kim chce grać. Zapewnia kartę zastępczą i własną odpowiedź dla osoby, której para jest nieobecna. Dziecko może odmówić udziału lub wybrać rolę rysownika czy konstruktora. Zakończenie nie zależy od liczby otrzymanych wiadomości. Archiwum jest wspólne na danym stanowisku i można je wyczyścić oddzielnie od gry.

W poczcie nie ma otwartego czatu, obcych kontaktów, publicznych rankingów, reakcji oceniających, obserwujących ani zegara odpowiedzi. Ogranicza to możliwe zachowania w samym programie. Nadal potrzebna jest uwaga dorosłego, np. przy pomijaniu kogoś w grupie lub komentowaniu rysunków na żywo.

### Następne pomysły do uzgodnienia z rodziną

- **Listy zmieniające świat.** Kociak z uszami narysowanymi u jednych kuzynów i sprężynowym ogonem wymyślonym u drugich pojawia się w porcie obu rodzin. Za tydzień wspólnie wybierają mu dom. Na razie w albumie zapisuje się połączenie opisów.
- **Festiwal klas.** Jeden stolik buduje orkiestrę, drugi scenografię, trzeci tworzy zwierzęta. Finałem jest wspólny spektakl na żywo. Nie wyłaniamy najlepszej grupy.
- **Poczta na wyjazd.** Wydruk krótkich kart z grafiką dla młodszych oraz wczytanie papierowego zaproszenia po powrocie. Przenoszenie albumu pomiędzy aktualizacjami i wersjonowanie formatu kodów przed rozbudową katalogu.

### Kontynuacja techniczna

Źródła w [pc/](pc/). Edytuj szablon i moduły, następnie generuj HTML i ZIP przez `python pc/build.py`. Polecenia `node pc/test.cjs` i `python pc/check.py` uruchamiają odpowiednio symulacje zasad oraz testy paczki w Chrome z Playwright. Sprawdzono sześć scenariuszy reguł i 600 losowych przebiegów, widoki przy pięciu szerokościach, powrót do tury, przeniesienie zapisu oraz obieg pocztówki między dwoma izolowanymi profilami. Do sprawdzenia z ludźmi pozostają czas i zrozumiałość gry, dźwięk, działanie na komputerze szkoły oraz kontakt między realnymi domami. Nie ma jeszcze sieciowego serwera wspólnej kampanii.

## 21. Następna przygoda • „Paczka, która nie mieściła się w żadnym domu”

**Status 1.4.** Po scaleniu gałąź główna to `main`. Rozdział 20 opisuje działającą grę. Ten rozdział jest propozycją kolejnego kroku, do sprawdzenia najpierw przy stole. Wersja 1.4 zmienia tylko księgę.

### Co dzieci zobaczą następnego ranka

Na molo stoi pół paczki. Krawędź jest idealnie gładka. Nela zagląda do środka.

> „Przesyłka do… obojga? Mam tu pół adresu, pół znaczka i pół kanapki. W sprawie kanapki odmawiam składania zeznań.”

Gdy druga grupa otworzy swoją połówkę, usłyszy inny fragment.

> „Jeżeli widzicie gdzieś przednią połowę kota, powiedzcie jej, żeby przestała iść. Tylna połowa jeszcze zakłada kalosze.”

Zwykła odpowiedź z Poczty Kuzynów staje się częścią świata. Jedno dziecko wybrało kocie uszy, drugie ogon jak sprężyna. Po złożeniu pocztówki w obu portach pojawia się ten sam mały stworek. Po jednej stronie słychać cichutkie wołanie, po drugiej ktoś nieustannie odbija się od sufitu. Dopiero dzieci wiedzą, dlaczego dzieją się obie rzeczy.

**Rodzinny rytuał.** Zanim gra odsłoni wspólny obrazek, obie grupy rysują własną wersję stworzenia na papierze. Odkładają rysunki do koperty „Otworzyć, kiedy się zobaczymy”. Podczas spotkania pokazują je jednocześnie. Jeśli na jednym rysunku stworek ma sześć nóg, a na drugim nie ma żadnej, zadaniem jest wymyślenie historii, co stało się po drodze. Nie ma wzorca do oceniania prac.

### Pierwsze zadanie • „Kichnięcie pod pomostem”

1. **Ślad.** Po połączeniu obu części rysunkowej pocztówki na Molo pojawia się zamknięta paczka. Grę można zamknąć. Paczka czeka także po ukończeniu rozdziału i nie znika po nocy.
2. **Odkrycie.** Po kliknięciu wystają tylko uszy, czubek albo rogi. Dzieci zgadują, co jest w środku. Po chwili wysuwa się druga część. Każda grupa rozpoznaje swój wkład. W grze solo Nela może dostarczyć drugą połowę wprost z fikcyjnego urzędu pocztowego.
3. **Kłopot.** Pod pomostem coś kicha. To malutki obłok, który boi się wypłynąć. Pierwsza cecha stworka pomaga go znaleźć. Druga pozwala mu pomóc. Prowadzący czyta po jednym zadaniu i odwraca ekran. Dzieci mogą wykonać ruch, dźwięk lub pokazać rysunek.
4. **Skutek.** Obłok zostaje nad portem. Kiedy następnym razem klikniemy latarnię, spróbuje nadać znak wymyślony przez dzieci. Przy dwóch błyskach robi dwa małe deszcze. Nela otwiera parasol dopiero po drugim i mówi „Doskonale. Nareszcie suchy parasol”.
5. **Powrót po czasie.** W kronice pojawia się jedno konkretne wspomnienie, np. „Kocie uszy znalazły obłok. Sprężynowy ogon pomógł mu wrócić na niebo”. Przy kolejnej wyprawie można wybrać stworka jako gościa obozu. Poboczna przygoda nie blokuje walki ani następnego dnia.

### Sześć krótkich prób daje dziewięć wariantów

Wybory już występują w rysunkowej pocztówce. Połącz jeden wiersz z pierwszej części z jednym z drugiej. Każda para powinna dać inną scenę bez konieczności pisania dziewięciu osobnych misji.

| Część | Znak z pocztówki | Zadanie przy stole | Wariant cichy |
|---|---|---|---|
| Odkrycie | Kocie uszy | Prowadzący szeleści papierem za jednym z dwóch pudełek. Wskaż, skąd dochodzi dźwięk. | Pokaż poruszający się róg kartki. |
| Odkrycie | Smoczy czubek | Czubek reaguje na ciepło. Dzieci udają detektor, a prowadzący podaje „cieplej” lub „chłodniej”. | Zbliżaj do siebie dłonie. |
| Odkrycie | Rogi z liści | Wśród trzech papierowych listków poszukajcie dwóch z pasującym wzorem żyłek. | Porównajcie zagięcia palcem. |
| Ratunek | Płetwy w kaloszach | Ułóżcie z kartek suchą drogę przez kałuże dla papierowej figurki. | Poprowadź palec po trasie. |
| Ratunek | Kółka od walizki | Zbudujcie z kartki wózek na obłok i wymyślcie, jak go zatrzymać na końcu stołu. | Narysujcie hamulec. |
| Ratunek | Ogon jak sprężyna | Pokażcie dłońmi, jak obłok odbija się trzy razy i powoli ląduje na niebie. | Ułóżcie trzy strzałki wysokości. |

### Trzy kolejne kluby • propozycje po sprawdzeniu pierwszego

- **Muzyka • Hymn dwóch domów.** Rytm jednej grupy i zakończenie drugiej stają się kołysanką w obozie. Każdy może dodać gest. W dniu rodzinnego spotkania jedna grupa zaczyna, druga rozpoznaje moment wejścia.
- **Wynalazki • Linia pocztowa Neli.** Napęd i lądowisko wyznaczają wygląd maszyny, która przywozi list. Raz na wyprawę dostarcza wskazówkę z dalekiej lokacji. Gdy w grze jest żagiel z gazety, Nela próbuje czytać go podczas lotu.
- **Przyroda • Hotel między ogrodami.** Dach powstaje w jednym miejscu, drzwi w drugim. Każdy dom poznaje innego gościa. Na kolejnym spotkaniu dzieci porównują ślady i dochodzą do wniosku, że to ten sam ślimak podróżujący z dwiema walizkami.

### Wariant szkolny • „Muzeum rzeczy niemożliwych”

Nauczyciel przygotowuje stoliki, papierowe koperty i jedno stanowisko komputerowe. Grupa A wymyśla górę stworka, B kończy zwierzaka A, C kończy zwierzaka B, a A kończy zwierzaka C. Każda grupa coś rozpoczyna i coś dostaje. Nauczyciel rozdziela kartki bez publicznego wybierania ulubionych osób. Gdy brakuje grupy, rolę przejmuje Nela. Pod koniec każdy stół urządza eksponat z nazwą, odciskiem łapki i jedną śmieszną zasadą opieki. Zwiedzający mogą dopowiedzieć, co stworek robi nocą. Bez ocen i głosowania na najlepszy stolik.

**Co sprawdzić po pierwszej próbie.** Czy każde dziecko umie wskazać, co wniosła druga grupa? Czy ktoś został bez zajęcia w oczekiwaniu na odpowiedź? Czy dzieci chcą pokazać sobie papierowe prace przy następnym spotkaniu? Jeśli nie, uprościć zabawę przed dodaniem następnych nagród.

### Przekazanie programistyczne • pierwszy mały zakres

1. Sprawdź aktualne `pc/mail.js`, `pc/app.js`, `pc/port.js` i `pc/rules.js`. Na początek obsłuż wyłącznie klub rysowania, jedną wybraną pocztówkę i zadanie na Molo. Zostaw obecne kody 7 i 9 cyfr. Obie strony mają w albumie opis kompletnej odpowiedzi, ale każda rozgrywa lokalną scenę we własnym tempie.
2. W albumie dodaj „Zaproś do portu”. Pokaż dorosłemu, jakie dwie cechy zostaną skopiowane. Zapisz w świecie tylko wersję wyglądu, wybrane cechy i etap zadania. Nie kopiuj pełnego kodu, nadawcy, danych szkoły, zdjęć ani treści całego albumu. Wyczyszczenie poczty nie usuwa już zaproszonej postaci. Wyjaśnij to w potwierdzeniu.
3. Stwórz jedną sylwetkę i sześć wymiennych elementów graficznych. Wygląd zależy od cech. Nie uzależniaj go od godziny, losowania ani urządzenia. Nie używaj kodu jako potwierdzenia tożsamości. Ta sama para cech może powstać u różnych rodzin.
4. Oddziel „rozegraj jeszcze raz” od „odbierz nagrodę”. Zaproszenie tej samej kombinacji nie tworzy duplikatów ani dodatkowych nagród. Stare zapisy bez gościa nadal się otwierają. Dodaj walidację, eksport i import. Zadanie nie może przestawić tury Admirała, zużyć przedmiotu ani zmienić wyniku głównej gry.
5. W testach sprawdź wszystkie dziewięć par cech, stary zapis, odświeżenie w połowie, dwukrotne zaproszenie, brak drugiej grupy i wyczyszczenie poczty. W dwóch niezależnych profilach przeglądarki ten sam komplet ma dać ten sam wygląd. Ukończenie w pierwszym domu nie może samo ukończyć próby w drugim.
6. Dopiero po próbie rodzinnej zdecyduj, czy rozszerzać następne kluby. Nie dodawaj obowiązkowych kont dzieci, czatu ani presji terminów. Nadal pierwszeństwo ma gra na komputerze.

**Krótki start kolejnej sesji.** „Przeczytaj rozdziały 20–21 księgi na main. Sprawdź, co już istnieje w kodzie. Jeżeli proszę o budowę, zacznij od jednej paczki na Molo z klubu rysowania. Zachowaj stare zapisy. Przetestuj oba domy na jednym komputerze i napisz, czego nie sprawdziłeś z rodziną”.

## 22. Nowy kierunek • pracownia świata i gra w domu i ogrodzie

**Status 1.5.** To projekt do przemyślenia i próby przy rodzinie. Nie zmieniono kodu. Rozdział zastępuje plan z rozdziałów 20–21 jako kierunek dalszej pracy. Port Gwiazd zostaje jako działający przykład. Pomysł paczki na Molo czeka na później w [PR #2](https://github.com/rybak9r2390r2/hybryda-nfc-ai/pull/2).

### Ustalenia z rozmowy

- **Gdzie.** Głównie dom i ogród. Konkretnego miejsca jeszcze nie ma. Później może dojść park.
- **Na czym.** Zabawa toczy się w świecie, a nie przy komputerze. Dzieci chodzą. Każde dziecko ma telefon albo gra z rodzicem, który go trzyma. Kilka dodatkowych telefonów gra postacie, które mówią. Internet jest dostępny.
- **Komputer.** Dorosły buduje na nim świat i przygodę oraz symuluje rozgrywkę przed wyjściem do ogrodu.
- **Pracownia.** Ma być mapa z granicami i zaznaczonymi obszarami, np. miasto i gaj. Osobne zakładki dla postaci, ekwipunku i questów. Wszystko rozmieszcza się na mapie.
- **Spotkania.** Inspiracja to FF7 i BG3. Forma jest otwarta. Dzieci są nieobliczalne. Dorosły może grać goblina na żywo. Nikt nie ginie i nie trzeba walczyć, żeby wygrać.
- **Ocena obecnej pracowni Portu Gwiazd.** Za mało wyboru i nieintuicyjna. Każdy nowy ekran ma robić jedną rzecz, mieć duże przyciski i dać się zrozumieć bez instrukcji.

### Urządzenia i role

| Urządzenie | Kto trzyma | Co robi |
|---|---|---|
| Komputer | Dorosły przed zabawą | Pracownia świata, wydruk naklejek, symulator kilku telefonów na jednym ekranie |
| Telefon bohatera | Dziecko lub rodzic z dzieckiem | Karta bohatera, plecak, skan miejsca, wybory w spotkaniu |
| Telefon postaci | Stoi za kartonową postacią lub w krzakach | Mówi kwestie postaci, gdy drużyna podejdzie albo gdy MG da znak. Dalszy ciąg stacji z Głosów Doliny |
| Telefon MG | Dorosły w trakcie zabawy | Widzi wszystko, zatwierdza zadania, uruchamia postacie, zmienia przebieg i kończy spotkanie po dobremu |

Telefony łączą się w jednym pokoju gry przez kod, bez kont dzieci. Wymaga to małego serwera synchronizacji w internecie. W stacjach głosowych użytkownik miał wcześniej przekroczenie czasu połączenia. Przed budową sprawdzić łączność na prawdziwych telefonach w ogrodzie.

### Mapa w dwóch warstwach

W domu GPS nie działa, a w ogrodzie myli się o kilka metrów. Gra rozpoznaje miejsce po **naklejce NFC** albo **kodzie QR**. Chrome na Androidzie czyta NFC ze strony, kod QR działa na każdym telefonie. GPS i podkład OpenStreetMap przydadzą się dopiero w parku.

- **Plan dorosłego.** Zdjęcie odręcznego rysunku domu i ogrodu albo pokoje narysowane prostokątami. Granica świata obejmuje tylko teren zabawy.
- **Mapa dzieci.** Na planie dorosły rysuje obszary i nadaje im fantastyczną postać. Salon to Miasto, krzaki przy płocie to Gaj, schowek to Jaskinia. Dzieci widzą tylko mapę fantastyczną i odkryte obszary.
- **Miejsca.** Punkt w obszarze odpowiada jednej naklejce, np. dąb, ławka, szafa. Do miejsca przypisuje się postać, przedmiot, quest lub spotkanie.

Plan domu zdradza układ mieszkania. Zostaje lokalnie u dorosłego i nie trafia do Poczty Kuzynów.

### Zakładki pracowni

1. **Mapa.** Podkład i granica świata.
2. **Obszary.** Wielokąty z nazwą, kolorem, klimatem i opcjonalnym efektem, np. „w Gaju spotkacie leśne stworzenia”.
3. **Miejsca.** Punkty i naklejki. Wydruk arkusza kodów QR z nazwami.
4. **Postacie.** Bohaterowie dzieci, postacie poboczne, stworzenia i przeciwnicy. Wygląd składany z części, cechy, kwestie, nastrój, telefon postaci, który ją gra.
5. **Ekwipunek.** Przedmioty z działaniem, ikoną i opcjonalną naklejką na prawdziwym rekwizycie.
6. **Questy.** Składane z gotowych klocków. *Idź do*, *porozmawiaj z*, *znajdź lub przynieś*, *pomóż*, *spotkanie*, *zadanie przy stole* zatwierdzane przez dorosłego. Każdy krok ma miejsce, warunek, kwestię i skutek. Koniec daje nagrodę albo zmienia mapę.
7. **Spotkania.** Przeciwnik, jego zamiary i możliwe zakończenia.
8. **Podgląd i symulator.** Kilka telefonów obok siebie. Skan zastępuje przycisk. Sekrety pozostają ukryte w widoku dzieci.

Świat, przygoda i zapis rozgrywki to trzy osobne pliki. Ten sam świat może posłużyć wielu przygodom.

### Spotkania • wiele zakończeń, nikt nie ginie

Zamiast punktów życia przeciwnik ma **pasek nastroju**, np. Złość goblina. Drużyna obniża go różnymi drogami. Gdy spadnie do zera, goblin zostaje przyjacielem, oddaje skradzioną rzecz albo ucieka do domu. Bohater nigdy nie umiera. Najwyżej jest oszołomiony i drugi bohater go cuci.

| Droga | Przykład w ogrodzie |
|---|---|
| Rozmowa | Zapytać, czemu goblin kradnie skarpetki. Okazuje się, że marznie mu nos |
| Spryt | Rzucić piłką w puszkę obok goblina, żeby się przestraszył i schował |
| Pomoc | Przynieść mu z plecaka szalik lub jagodę |
| Zabawowa walka | Pojedynek na poduszki, berek lub rzut do celu. Trafienia zmniejszają odwagę goblina |
| Ucieczka | Zawsze dostępna. Wracacie z innym planem i niczego nie tracicie |

Co zostaje z FF7 i BG3:
- **Zamiar przeciwnika widać z góry.** „Goblin zaraz schowa klucz do kieszeni!”.
- **Menu na telefonie** z kilkoma dużymi wyborami w turze dziecka.
- **Kostka K20** jako dodatek. Prawdziwa na trawie albo w telefonie.
- **Otoczenie** jako prawdziwe przedmioty w ogrodzie.
- **Iskra Drużyny.** Rośnie, gdy dzieci sobie pomagają. Pełną uruchamia wspólny gest lub dwa telefony przy jednej naklejce.

Spotkanie ma dwa tryby:
- **Aplikacja prowadzi.** Telefon mówi za przeciwnika i pilnuje kolejności.
- **MG prowadzi na żywo.** Dorosły gra goblina. Na telefonie MG ma tylko kartę goblina, pasek nastroju i kilka przycisków, np. „rozśmieszyli mnie”, „dostałem prezent”, „uciekam”. Gdy coś pójdzie nie tak, przycisk **„Kończymy po dobremu”** zamyka scenę miłym zakończeniem.

### Najpierw próba bez kodu

Formy spotkania nie da się dobrze wymyślić przy biurku. Przed budową rozegrać trzy krótkie próby, każdą po 10–15 minut.

1. **Goblin na żywo z kartkami.** Dorosły gra goblina. Dzieci mają kartki z wyborami i kostkę. Nastrój goblina zaznacza się spinaczem na pasku z papieru.
2. **Goblin z telefonu.** Jeden telefon za kartonem mówi kwestie goblina. Dzieci odpowiadają na żywo, dorosły przesuwa spinacz.
3. **Bez walki.** To samo spotkanie, ale do wyboru są tylko rozmowa, spryt i pomoc.

Po każdej próbie zapisać, co dzieci zrobiły same, kiedy straciły zainteresowanie, czego chciały spróbować, a czego gra nie przewidziała. Od tego zależy, czy aplikacja ma liczyć tury, czy tylko pomagać dorosłemu.

### Kolejność budowy po próbie

1. Pracownia • mapa, obszary, miejsca i wydruk kodów QR. Symulator jednego telefonu.
2. Postacie i ekwipunek.
3. Questy z klocków i podgląd.
4. Telefony • bohater, skan QR i NFC, pokój z kodem, synchronizacja.
5. Telefony postaci i telefon MG.
6. Spotkania w formie wybranej po próbie.
7. Później • park z OpenStreetMap i GPS, Poczta Kuzynów w nowym świecie, paczka na Molo.

Każdy etap ma działać sam i być sprawdzony w symulatorze na komputerze przed wyjściem do ogrodu.

### Szkic danych

- **Świat** • `wersja`, `plan` (obraz, granica), `obszary[]` (nazwa, kształt, wygląd, efekt), `miejsca[]` (obszar, punkt, naklejka), `postacie[]`, `przedmioty[]`.
- **Przygoda** • `swiat` (identyfikator i wersja), `questy[]` (kroki z miejscem, warunkiem, kwestią, skutkiem), `spotkania[]` (przeciwnik, nastrój, drogi, zakończenia).
- **Rozgrywka** • drużyna, plecaki, odkryte obszary, etapy questów, wspomnienia do kroniki.

Zapisy mają numer wersji i migracje od pierwszego dnia. Nie przechowywać prawdziwych imion, zdjęć dzieci ani adresu.

### Pytania otwarte

- Forma spotkań po trzech próbach.
- Rozwój bohatera • poziomy i umiejętności czy tylko nowe przedmioty i stworzenia.
- Ile telefonów postaci i jakich. Czy wystarczą stare telefony w Wi-Fi.
- Gdzie stoi serwer synchronizacji • darmowa usługa w internecie czy komputer w domowym Wi-Fi.

**Krótki start kolejnej sesji.** „Przeczytaj rozdziały 22 i 23 księgi. Zapytaj, jak wypadły próby spotkań. Dopiero potem zacznij od etapu 1 • mapa, obszary i miejsca w pracowni na komputerze”.

## 23. Rozwinięcie • jak to wygląda w praktyce

**Status 1.5.** Szczegóły do rozdziału 22. To nadal projekt. Liczby, nazwy i przykłady są propozycjami do zmiany po próbie z dziećmi.

### Przykładowa przygoda • „Goblin od skarpetek”

Około 45 minut. Dwoje dzieci z rodzicami, jeden dorosły jako MG, dwa telefony postaci. Dom i ogród.

**Mapa.**

| Prawdziwe miejsce | Na mapie dzieci | Naklejka |
|---|---|---|
| Salon | Miasto Iskierki | Na regale • „Poczta Neli” |
| Próg tarasu | Most Mgieł | Na framudze • „Most” |
| Krzaki przy płocie | Szeptany Gaj | Na palu • „Dziupla Sowy” |
| Szopa lub kąt za domem | Jaskinia Goblina | Na drzwiach • „Jaskinia” |
| Pod schodami | Schowek Skarbów | W pudełku • „Skrzynia” |

**Postacie.**
- **Nela** na telefonie postaci w Mieście. Zleca zadanie i żartuje.
- **Profesor Sowa** na drugim telefonie postaci w Gaju. Daje zagadkę i podpowiedź.
- **Skarpetnik**, goblin grany na żywo przez MG w Jaskini. Telefon MG ma jego kartę.

**Przebieg.**

1. **Miasto.** Dzieci skanują „Pocztę Neli”. Telefon Neli budzi się. „Ktoś ukradł wszystkie lewe skarpetki w mieście! Zostały same prawe. Chodzę w dwóch prawych i ciągle skręcam w prawo”. Telefony bohaterów pokazują quest i strzałkę do Mostu.
2. **Most.** Skan odkrywa Gaj na mapie. Zadanie przy stole • przejść po „kamieniach” z poduszek, nie dotykając podłogi. MG zatwierdza na swoim telefonie.
3. **Gaj.** Sowa zadaje zagadkę z trzema odpowiedziami na telefonach dzieci. Po dobrej odpowiedzi każdy dostaje do plecaka **Ciepłą Jagodę**. Po złej Sowa się śmieje i daje podpowiedź. Nie da się utknąć.
4. **Jaskinia.** Skan zaczyna spotkanie. MG wychodzi jako goblin w skarpetce na ręce.
5. **Zakończenie.** Zależy od drogi. Skarpetnik zostaje przyjacielem i oddaje skarpetki, zawiera umowę albo ucieka i zostawia mapę do Schowka. Skrzynia pod schodami zawiera prawdziwy drobiazg. Nela na swoim telefonie dziękuje i wpisuje wspomnienie do kroniki.

### Bohater dziecka

Dziecko tworzy bohatera na komputerze z dorosłym albo na swoim telefonie przed zabawą. Kreator ma najwyżej pięć ekranów.

1. **Kim jesteś?** Cztery drogi do wyboru:
   - **Odkrywca** • raz na przygodę widzi ukrytą rzecz na mapie.
   - **Opiekun** • lepiej uspokaja stworzenia i cuci kolegę.
   - **Majsterkowicz** • naprawia i łączy dwa przedmioty w jeden.
   - **Bard** • piosenką lub żartem zmienia nastrój w spotkaniu.
2. **Jak wyglądasz?** Postać składana z części, takich jak głowa, strój, kolor i czapka. Bez zdjęć dziecka.
3. **Twoje mocne strony.** Trzy cechy • **Odwaga**, **Spryt** i **Serce**. Dziecko rozdaje 4 punkty, najwyżej 2 na jedną cechę. Cechy pasują do dróg w spotkaniu.
4. **Śmieszna słabostka.** Np. „boi się motyli”, „zawsze kicha przy magii”. To tylko do odgrywania, bez kary w grze.
5. **Towarzysz.** Małe stworzenie z listy. Raz na spotkanie może pomóc.

Imię bohatera to pseudonim. Prawdziwe imię dziecka nie jest potrzebne.

### Ekwipunek

Plecak ma 4 miejsca. Tak dzieci łatwiej ogarną zawartość. Każdy przedmiot ma ikonę, jedno zdanie opisu i jedno działanie.

| Rodzaj | Przykład | Działanie |
|---|---|---|
| Narzędzie | Latarka Świetlika | Odkrywa ukryte miejsce na mapie |
| Dar | Ciepła Jagoda, szalik | W spotkaniu mocno obniża nastrój przeciwnika, jeśli tego potrzebuje |
| Zaklęcie | Karta Bańki | Raz chroni przed zamiarem przeciwnika |
| Klucz | Mosiężny klucz | Otwiera krok questa lub skrzynię |
| Pamiątka | Lewa skarpetka | Bez działania. Zostaje w kronice |

Przedmiot może mieć prawdziwy rekwizyt z naklejką. Skan rekwizytu dodaje go do plecaka. Ponowny skan w spotkaniu go używa. Wymiana między dziećmi wymaga zgody na obu telefonach.

### Questy z klocków

**Kroki.**
- *Idź do* miejsca.
- *Porozmawiaj z* postacią.
- *Znajdź lub przynieś* przedmiot.
- *Pomóż* postaci.
- *Zagadka* z trzema odpowiedziami.
- *Zadanie przy stole* zatwierdzane przez MG.
- *Spotkanie*.

**Warunki.**
- Masz przedmiot.
- Byliście w miejscu.
- Skończony inny quest.
- MG dał znak.

**Skutki.**
- Daj przedmiot.
- Odkryj obszar.
- Postać mówi.
- Zmień nastrój postaci.
- Otwórz kolejny quest.
- Wpis do kroniki.

**Ograniczenia na start.** Najwyżej 8 kroków w queście i najwyżej 3 zakończenia. Gdy drużyna stoi w miejscu kilka minut, telefon MG proponuje podpowiedź. Podpowiedzi mają 3 poziomy, od delikatnej po prawie odpowiedź. Każdy krok można pominąć z telefonu MG.

### Spotkanie krok po kroku

1. **Start.** Skan miejsca. Na telefonach pojawia się przeciwnik i pasek nastroju z 5 kratkami.
2. **Zamiar.** Przeciwnik zapowiada, co zrobi po turze drużyny. „Skarpetnik chce schować skarpetki do dziury!”.
3. **Tura drużyny.** Każde dziecko wybiera na telefonie jedno podejście.
   - **Serce** • rozmowa lub pomoc.
   - **Spryt** • podstęp lub otoczenie.
   - **Odwaga** • zabawowa walka lub stawienie czoła.

   Do podejścia można dołożyć przedmiot.
4. **Wykonanie w świecie.** Dziecko naprawdę coś robi. Pyta goblina, rzuca piłką w puszkę, robi minę albo staje do pojedynku na poduszki.
5. **Wynik.** Dorosły wybiera na telefonie albo rzuca się K20 z premią z cechy. Są trzy wyniki.
   - **Super** • nastrój spada o 2 kratki.
   - **Udało się** • nastrój spada o 1 kratkę.
   - **Zabawna wpadka** • nastrój bez zmian, ale Iskra Drużyny rośnie.

   Nie ma wyniku „porażka”.
6. **Reakcja przeciwnika.** Wykonuje zamiar, chyba że dzieci go zablokowały. Zamiar nigdy nie zabiera bohatera z gry. Najwyżej coś chowa, przestawia albo oszałamia bohatera na jedną turę.
7. **Iskra Drużyny.** Pełna po 3 pomocach lub wpadkach. Wspólny gest lub dwa telefony przy jednej naklejce zbijają wtedy 3 kratki naraz.
8. **Koniec.** Nastrój na zero. Zakończenie zależy od podejścia użytego najczęściej.
   - Po **Sercu** przeciwnik zostaje przyjacielem.
   - Po **Sprycie** zawiera umowę.
   - Po **Odwadze** ucieka i zostawia nagrodę.

**Zasady.** Każde dziecko ma tyle samo tur. Młodsze może pokazać zamiast mówić. Spotkanie trwa najwyżej około 10 minut. Potem telefon MG proponuje zakończenie. „Kończymy po dobremu” działa zawsze i daje najmilsze zakończenie.

### Ekrany telefonów

**Telefon bohatera** ma 5 ekranów.
- **Mapa** pokazuje odkryte obszary i strzałkę do celu.
- **Plecak** to 4 miejsca.
- **Bohater** to wygląd, cechy i towarzysz.
- **Skanuj** to jeden duży przycisk.
- **Spotkanie** to 3 podejścia i plecak.

Na każdym ekranie są najwyżej 3 główne przyciski. Jest ikona i krótki tekst, który telefon może przeczytać na głos, bo siedmiolatek nie musi czytać płynnie. Wibracja potwierdza skan.

**Telefon postaci** ma 3 stany.
- **Czeka.** Ciemny ekran z oczami postaci, które czasem mrugają.
- **Mówi.** Twarz i głos nagrany przez dorosłego albo z syntezatora.
- **Słucha.** Czeka, aż MG wybierze odpowiedź z listy.

Postać budzi się po skanie obok, na znak MG albo o ustalonej porze. Ekran przyciemnia się, żeby oszczędzać baterię.

**Telefon MG** ma 3 widoki.
- **Oś przygody** pokazuje, który quest i krok trwa.
- **Drużyna** pokazuje, kto gdzie jest i co ma w plecaku.
- **Pilot** ma przyciski:
  - podpowiedź,
  - obudź postać,
  - zatwierdź zadanie,
  - pomiń krok,
  - pauza na obiad,
  - zakończ po dobremu.

Sekrety widzi tylko telefon MG.

### Rozwój po przygodzie

Na start proponujemy rozwój bez punktów doświadczenia.
- **Odznaki** za dokonania, np. „Przyjaciel goblinów”, „Przeszedł Most Mgieł”. Odznaka może odblokować nowe zdanie postaci albo nowy wygląd.
- **Nowa umiejętność** co 2–3 przygody, wybierana z dwóch.
- **Towarzysz rośnie** i zmienia wygląd po przygodach, w których pomagał.

Poziomy i drzewko umiejętności można dodać później, jeśli dzieci zechcą liczyć.

### Bezpieczeństwo na dworze

- Granica świata w pracowni odpowiada prawdziwej granicy zabawy. Żadnych naklejek przy ulicy, wodzie ani schodach bez barierki.
- Telefonu nie trzyma się w biegu. W zabawie ruchowej telefon odkłada się na ławkę albo trzyma go rodzic.
- W zabawowej walce tylko miękkie rzeczy • poduszki, piłki z gąbki, papierowe kule.
- Nie celujemy w twarz. Dziecko może zawsze powiedzieć „stop” i wtedy spotkanie się zatrzymuje.

### Zestaw do próby bez kodu

Do wydruku lub narysowania przed próbami z rozdziału 22.
- 2 karty bohatera z cechami Odwaga, Spryt i Serce.
- Karta goblina z paskiem 5 kratek i spinaczem.
- 3 duże karty podejść • Serce, Spryt, Odwaga.
- 6 kart przedmiotów, w tym Ciepła Jagoda, Latarka i Karta Bańki.
- Kartki z nazwami obszarów do przyklejenia w domu i ogrodzie.
- K20 albo kostka K6, gdzie 1–2 to wpadka, 3–5 to udało się, a 6 to super.
- Kartka MG z kwestiami Skarpetnika.
  - „Moje skarpetki! To znaczy… wasze. To znaczy… ciepłe!”
  - „Nos mi marznie. Goblinom zawsze marznie nos”.
  - „Umowa? Co to jest umowa? Czy da się ją założyć na nogę?”

### Technika w skrócie

- Jedna aplikacja WWW w Chrome dla komputera i telefonów. Bez instalacji ze sklepu. Można ją dodać do ekranu głównego.
- Skan przez Web NFC w Chrome na Androidzie, a kod QR przez aparat jako zapas na każdym telefonie.
- Telefon MG jest Sędzią z rozdziału 8. Rozstrzyga i zapisuje wynik. Pozostałe telefony pokazują gotowy rezultat.
- Krótka utrata sieci nie psuje gry. Telefon zapamiętuje akcję i wysyła ją po powrocie sieci.
- Serwer synchronizacji to mały program z połączeniem na żywo. Można go postawić w darmowej usłudze w internecie albo na domowym komputerze w Wi-Fi. Wybór po próbie łączności w ogrodzie.
