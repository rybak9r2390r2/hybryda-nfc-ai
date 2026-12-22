# Dolina Iskierki • księga gry i przewodnik do dalszej pracy

**Wersja 1.0 • 22 grudnia 2026 • etap twórczy, bez wdrażania zmian w grze**

Repozytorium [rybak9r2390r2/hybryda-nfc-ai](https://github.com/rybak9r2390r2/hybryda-nfc-ai/tree/android/wyprawa) · gałąź `android/wyprawa` · sprawdzony punkt odniesienia `a1cb30a15bd32a07c4c8badea48fae9786de9d7c`.

> **Gdyby z całej gry została jedna scena.** Dwoje dzieci kuca obok kartonu. Ze środka słychać cichutkie mruczenie. Jedno odtwarza rytm łapkami, drugie przytyka do pudełka papierowy klucz. Z kartonu odzywa się bardzo poważny głos. „Dziękuję za otwarcie drzwi. Czy możecie je teraz zamknąć? Chcę wejść jeszcze raz”. Dzieci wybuchają śmiechem. Telefon przez cały czas trzyma dorosły.

## 1. Start dla Kiro, Claude’a lub kolejnej rozmowy

Skopiuj poniższy akapit razem z plikiem albo wskaż ten plik w repozytorium.

> Przejmujesz rodzinną grę „Dolina Iskierki” w projekcie Hybryda NFC-AI. Przeczytaj tę księgę w całości. Rozmawiamy po polsku. Na razie prowadzimy burzę mózgów. Zachowaj kod i istniejące zapisy bez zmian. Najpierw porównaj stan gałęzi android/wyprawa z rozdziałem 3. W kilku zdaniach powiedz, co istnieje, co jest makietą i co pozostaje pomysłem. Zaproponuj jedną scenę do wspólnego dopracowania. Dopiero po wyraźnym poleceniu budowy wdrażaj uzgodniony fragment. Każdą nowość trzeba móc przetestować na jednym komputerze bez telefonu i zakupów. Nie uruchamiaj samoczynnie okien ani plików BAT u użytkownika. Przy zmianach wykonaj testy bez okien i napisz, czego nie sprawdziłeś na żywo. Nie publikuj zmian na main. Nie modyfikuj Planera2. Jeżeli nie widzisz repozytorium, korzystaj z opisu poniżej i zaznacz, że stan kodu pozostaje niezweryfikowany.

**Punkt wznowienia.** Wysłuchaliśmy nagrania z testów rodzinnych. Efekty zwierzęce sprawdzają się lepiej niż odczytywanie ich liter przez lektora. Na dziś najbardziej interesuje nas, jak napisać zabawną obsadę i dać dzieciom pole do odegrania własnych pomysłów. Szczególne życzenie rodziny to kotek. Najbliższa decyzja dotyczy osobowości i sposobu mówienia kota. Robocze imiona, teksty i liczby w części twórczej można zmienić.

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

**Pierwsze pytanie na kolejne spotkanie twórcze.** Co zrobi Nela, jeśli dzieci zamiast otworzyć jej paczkę, postanowią wysłać ją na Księżyc? Przygotuj trzy zabawne odpowiedzi, z których każda uruchamia inną krótką zabawę poza ekranem.
